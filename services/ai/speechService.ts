/**
 * speechService.ts
 * Robust TTS + STT service for the Mock Interview feature.
 *
 * TTS: Web Speech API SpeechSynthesis, with a module-level registry that keeps
 *      utterance objects alive so Chrome's GC does not kill queued speech.
 *
 * STT: Wraps the browser SpeechRecognition API with a 2.5-second silence
 *      detector that fires onSilenceCallback so the session can auto-submit.
 *
 * This module touches `window` only inside functions so it is safe to import
 * during server-side rendering.
 */

// ─────────────────────────────────────────────────────────────────────────────
// Types for the non-standard SpeechRecognition API
// ─────────────────────────────────────────────────────────────────────────────

interface RecognitionAlternative {
  transcript: string;
  confidence: number;
}
interface RecognitionResult {
  readonly isFinal: boolean;
  readonly length: number;
  [index: number]: RecognitionAlternative;
}
interface RecognitionEvent {
  resultIndex: number;
  results: { readonly length: number; [index: number]: RecognitionResult };
}
interface RecognitionErrorEvent {
  error: string;
}
interface SpeechRecognitionLike {
  continuous: boolean;
  interimResults: boolean;
  lang: string;
  maxAlternatives: number;
  onstart: (() => void) | null;
  onresult: ((event: RecognitionEvent) => void) | null;
  onerror: ((event: RecognitionErrorEvent) => void) | null;
  onend: (() => void) | null;
  start(): void;
  stop(): void;
}
type SpeechRecognitionCtor = new () => SpeechRecognitionLike;

// ─────────────────────────────────────────────────────────────────────────────
// TTS (Text-to-Speech)
// ─────────────────────────────────────────────────────────────────────────────

/** Keeps utterances referenced so Chrome does not garbage-collect them mid-play. */
const activeUtterances: SpeechSynthesisUtterance[] = [];

let audioUnlocked = false;

const getSynth = (): SpeechSynthesis | null =>
  typeof window !== "undefined" && "speechSynthesis" in window
    ? window.speechSynthesis
    : null;

/**
 * Call synchronously inside a click/tap handler BEFORE any async work. Plays a
 * zero-length silent utterance so later TTS calls are allowed by autoplay rules.
 */
export function unlockAudio(): void {
  if (audioUnlocked) return;
  const synth = getSynth();
  if (!synth) return;

  try {
    synth.cancel();
    const silent = new SpeechSynthesisUtterance("");
    silent.volume = 0;
    silent.rate = 16;
    activeUtterances.push(silent);
    silent.onend = () => {
      const idx = activeUtterances.indexOf(silent);
      if (idx !== -1) activeUtterances.splice(idx, 1);
    };
    synth.speak(silent);
    audioUnlocked = true;
    console.log("[SpeechService] Audio engine unlocked.");
  } catch (err) {
    console.warn("[SpeechService] unlockAudio failed:", err);
  }
}

/**
 * Speaks `text`, cancelling anything already queued.
 * Returns the utterance so callers can cancel it, or null when there is
 * nothing to say / speech synthesis is unavailable.
 */
export function speak(
  text: string,
  onEndCallback?: () => void,
): SpeechSynthesisUtterance | null {
  const synth = getSynth();
  if (!synth) {
    onEndCallback?.();
    return null;
  }

  synth.cancel();

  if (!text || text.trim() === "") {
    onEndCallback?.();
    return null;
  }

  const utterance = new SpeechSynthesisUtterance(text);
  activeUtterances.push(utterance);

  const voices = synth.getVoices();
  const preferred = voices.find(
    (v) =>
      (v.name.includes("Google") ||
        v.name.includes("Natural") ||
        v.name.includes("Microsoft")) &&
      v.lang.startsWith("en"),
  );
  if (preferred) utterance.voice = preferred;

  utterance.lang = "en-US";
  utterance.rate = 1.0;
  utterance.pitch = 1.0;
  utterance.volume = 1.0;

  const cleanup = () => {
    const idx = activeUtterances.indexOf(utterance);
    if (idx !== -1) activeUtterances.splice(idx, 1);
  };

  // Chrome stops utterances longer than ~15s; periodic resume keeps it alive.
  const resumeInterval = setInterval(() => {
    if (synth.speaking) {
      synth.resume();
    } else {
      clearInterval(resumeInterval);
    }
  }, 10000);

  utterance.onend = () => {
    clearInterval(resumeInterval);
    cleanup();
    onEndCallback?.();
  };

  utterance.onerror = (e) => {
    clearInterval(resumeInterval);
    if (e.error !== "interrupted" && e.error !== "canceled") {
      console.error("[SpeechService] TTS error:", e.error);
    }
    cleanup();
    onEndCallback?.();
  };

  synth.speak(utterance);
  return utterance;
}

/** Immediately cancels all active TTS output. */
export function stopSpeaking(): void {
  getSynth()?.cancel();
  activeUtterances.length = 0;
}

// ─────────────────────────────────────────────────────────────────────────────
// STT (Speech-to-Text)
// ─────────────────────────────────────────────────────────────────────────────

const getRecognitionCtor = (): SpeechRecognitionCtor | null => {
  if (typeof window === "undefined") return null;
  const w = window as unknown as {
    SpeechRecognition?: SpeechRecognitionCtor;
    webkitSpeechRecognition?: SpeechRecognitionCtor;
  };
  return w.SpeechRecognition || w.webkitSpeechRecognition || null;
};

let recognitionInstance: SpeechRecognitionLike | null = null;
let silenceTimer: ReturnType<typeof setTimeout> | null = null;

const SILENCE_THRESHOLD_MS = 2500;

/**
 * Starts the microphone and streams transcripts back via callbacks. The
 * silence detector resets on every new result; after 2.5s without speech,
 * onSilenceCallback fires with the accumulated transcript.
 *
 * Returns false when SpeechRecognition is unsupported or fails to start.
 */
export function startListening(
  onResultCallback?: (transcript: string, isFinal: boolean) => void,
  onSilenceCallback?: (transcript: string) => void,
): boolean {
  const Recognition = getRecognitionCtor();
  if (!Recognition) {
    console.error(
      "[SpeechService] SpeechRecognition is not supported in this browser.",
    );
    return false;
  }

  stopListening();

  const recognition = new Recognition();
  recognitionInstance = recognition;
  recognition.continuous = true;
  recognition.interimResults = true;
  recognition.lang = "en-US";
  recognition.maxAlternatives = 1;

  let accumulatedFinal = "";

  const resetSilenceTimer = () => {
    if (silenceTimer) clearTimeout(silenceTimer);
    silenceTimer = setTimeout(() => {
      console.log("[SpeechService] Silence detected – auto-submitting.");
      stopListening();
      onSilenceCallback?.(accumulatedFinal.trim());
    }, SILENCE_THRESHOLD_MS);
  };

  recognition.onstart = () => {
    console.log("[SpeechService] Listening started.");
    resetSilenceTimer();
  };

  recognition.onresult = (event) => {
    let interimTranscript = "";
    let latestFinal = "";

    for (let i = event.resultIndex; i < event.results.length; i++) {
      const result = event.results[i];
      if (result.isFinal) {
        latestFinal += result[0].transcript;
      } else {
        interimTranscript += result[0].transcript;
      }
    }

    if (latestFinal) accumulatedFinal += latestFinal;

    const combined = (accumulatedFinal + interimTranscript).trim();
    onResultCallback?.(combined, false);

    resetSilenceTimer();
  };

  recognition.onerror = (event) => {
    if (event.error === "no-speech" || event.error === "aborted") return;
    console.error("[SpeechService] STT error:", event.error);
  };

  recognition.onend = () => {
    console.log("[SpeechService] Recognition ended.");
    if (silenceTimer) {
      clearTimeout(silenceTimer);
      silenceTimer = null;
      if (accumulatedFinal.trim()) {
        onSilenceCallback?.(accumulatedFinal.trim());
      }
    }
    recognitionInstance = null;
  };

  try {
    recognition.start();
  } catch (err) {
    console.error("[SpeechService] Could not start recognition:", err);
    recognitionInstance = null;
    return false;
  }

  return true;
}

/** Stops the active STT session and clears the silence timer. */
export function stopListening(): void {
  if (silenceTimer) {
    clearTimeout(silenceTimer);
    silenceTimer = null;
  }
  if (recognitionInstance) {
    try {
      recognitionInstance.stop();
    } catch {
      // Already stopped – ignore.
    }
    recognitionInstance = null;
  }
}

/** Convenience check for UI components to hide the mic button when unsupported. */
export function isSpeechRecognitionSupported(): boolean {
  return Boolean(getRecognitionCtor());
}
