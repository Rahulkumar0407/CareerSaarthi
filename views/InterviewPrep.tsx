"use client";

import React, { useState, useRef, useEffect, useCallback, useSyncExternalStore } from "react";
import Image from "next/image";
import Link from "next/link";
import { generateAIResponse } from "@/services/ai/openRouterService";
import {
  Award,
  BarChart,
  Briefcase,
  Loader2,
  Mic,
  Send,
  Star,
  ThumbsDown,
} from "lucide-react";
import { api, getToken, getUserId } from "@/api/client";
import * as speechService from "@/services/ai/speechService";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Skeleton } from "@/components/ui/skeleton";
import { PageHeader } from "@/components/page-header";

import interviewerAvatar from "@/assets/bot-avatar.png";

interface SpeechRecognitionResultLike {
  isFinal: boolean;
  [index: number]: { transcript: string };
}

interface SpeechRecognitionEventLike {
  resultIndex: number;
  results: {
    length: number;
    [index: number]: SpeechRecognitionResultLike;
  };
}

interface SpeechRecognitionLike {
  continuous: boolean;
  interimResults: boolean;
  lang: string;
  onstart: (() => void) | null;
  onresult: ((event: SpeechRecognitionEventLike) => void) | null;
  onerror: ((event: { error: string }) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
}

const getSpeechRecognitionCtor = () => {
  if (typeof window === "undefined") return undefined;
  const speechWindow = window as unknown as {
    SpeechRecognition?: new () => SpeechRecognitionLike;
    webkitSpeechRecognition?: new () => SpeechRecognitionLike;
  };
  return speechWindow.SpeechRecognition || speechWindow.webkitSpeechRecognition;
};

const SpeechRecognitionConstructor = getSpeechRecognitionCtor();
const recognition: SpeechRecognitionLike | null = SpeechRecognitionConstructor
  ? new SpeechRecognitionConstructor()
  : null;
if (recognition) {
  recognition.continuous = true;
  recognition.interimResults = true;
  recognition.lang = "en-US";
}

// Keeps speech support SSR-safe: the server snapshot is always false, the
// client snapshot reflects the browser API without a hydration mismatch.
const subscribeToNothing = () => () => {};
const getSpeechSupport = () => Boolean(recognition);
const getServerSpeechSupport = () => false;

// Message ids are React keys only; a counter avoids reading the clock.
let messageId = 0;
const nextMessageId = () => {
  messageId += 1;
  return messageId;
};

interface InterviewMessage {
  id: number;
  type: "bot" | "user";
  content: string;
}

interface TranscriptEntry {
  speaker: "SYSTEM" | "INTERVIEWER" | "USER";
  text: string;
}

interface InterviewFeedback {
  clarity_confidence_score?: number;
  star_method_score?: number;
  keyword_score?: number;
  overall_feedback?: string;
  strengths?: string[];
  areas_for_improvement?: string[];
  error?: string;
}

interface InterviewSession {
  _id: string;
}

type InterviewView = "setup" | "interviewing" | "feedback";

export default function InterviewPrep() {
  const [currentView, setCurrentView] = useState<InterviewView>("setup");
  const [jobTitle, setJobTitle] = useState("");
  const [messages, setMessages] = useState<InterviewMessage[]>([]);
  const [transcript, setTranscript] = useState<TranscriptEntry[]>([]);
  const [feedback, setFeedback] = useState<InterviewFeedback | null>(null);
  const [currentSessionId, setCurrentSessionId] = useState<string | null>(null);
  const [inputMessage, setInputMessage] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);
  const finalTranscriptRef = useRef("");
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const supportsSpeech = useSyncExternalStore(
    subscribeToNothing,
    getSpeechSupport,
    getServerSpeechSupport,
  );

  const speak = (text: string) => {
    if (!text) return;
    speechService.speak(text.replace(/_|\*/g, ""));
  };

  useEffect(() => {
    if (currentView === "interviewing" && messages.length > 0) {
      const lastMessage = messages[messages.length - 1];
      if (lastMessage.type === "bot" && !isLoading) {
        speak(lastMessage.content);
      }
    }
  }, [messages, isLoading, currentView]);

  const startInterview = async () => {
    if (!jobTitle.trim()) {
      setFormError("Enter the role you are interviewing for.");
      return;
    }

    setFormError(null);
    setSaved(false);
    setCurrentSessionId(null);

    // Unlock speech synthesis inside the click handler so the browser keeps
    // the user-activation grant.
    speechService.unlockAudio();

    setCurrentView("interviewing");
    setIsLoading(true);
    const initialMessage = `Alright, let's begin your interview simulation for the ${jobTitle} position. I'll be your interviewer today.`;
    setMessages([{ id: nextMessageId(), type: "bot", content: initialMessage }]);
    setTranscript([{ speaker: "SYSTEM", text: `Interview for role: ${jobTitle}` }]);

    speak(initialMessage);

    // Sessions are only persisted for signed-in users; guests rehearse in the
    // tab without writing rows under a placeholder id.
    if (getToken()) {
      try {
        const session = await api.post<InterviewSession>("/api/interviews", {
          userId: getUserId(),
          interviewType: "custom",
          customRole: jobTitle,
          status: "in_progress",
        });
        setCurrentSessionId(session._id);
      } catch (caught) {
        console.error("Could not create interview session:", caught);
      }
    }

    try {
      const systemPrompt = `You are an expert interviewer hiring for a "${jobTitle}" position. Start by introducing yourself briefly and then ask the first relevant question (it can be behavioral or technical). Ask only one question at a time.`;
      const botResponseText = await generateAIResponse(systemPrompt, "", "interview");
      const botMessage: InterviewMessage = {
        id: nextMessageId(),
        type: "bot",
        content: botResponseText,
      };
      setMessages((prev) => [...prev, botMessage]);
      setTranscript((prev) => [...prev, { speaker: "INTERVIEWER", text: botResponseText }]);
    } catch (caught) {
      console.error("Could not start interview:", caught);
      setMessages((prev) => [
        ...prev,
        {
          id: nextMessageId(),
          type: "bot",
          content: "Sorry, the interview could not start. Check your connection and try again.",
        },
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  const sendAnswer = useCallback(
    async (isTimeout = false) => {
      const message = isTimeout ? "User did not respond within 20 seconds." : inputMessage.trim();
      if ((!message && !isTimeout) || isLoading) return;

      speechService.stopSpeaking();
      if (!isTimeout) {
        const userMessage: InterviewMessage = {
          id: nextMessageId(),
          type: "user",
          content: message,
        };
        setMessages((prev) => [...prev, userMessage]);
        setTranscript((prev) => [...prev, { speaker: "USER", text: message }]);
      }
      setInputMessage("");
      setIsLoading(true);

      try {
        const transcriptText = [...transcript, { speaker: "USER", text: message }]
          .map((t) => `${t.speaker}: ${t.text}`)
          .join("\n\n");
        const prompt = `The user has just answered your previous question for the "${jobTitle}" role. Provide brief, constructive feedback in one sentence, and then ask the next logical question. Ask only one question or provide one piece of feedback at a time.\n\nTRANSCRIPT SO FAR:\n${transcriptText}`;

        const botResponseText = await generateAIResponse(prompt, "", "interview");
        const botMessage: InterviewMessage = {
          id: nextMessageId(),
          type: "bot",
          content: botResponseText,
        };
        setMessages((prev) => [...prev, botMessage]);
        setTranscript((prev) => [...prev, { speaker: "INTERVIEWER", text: botResponseText }]);
      } catch (caught) {
        console.error("Could not send answer:", caught);
        setMessages((prev) => [
          ...prev,
          {
            id: nextMessageId(),
            type: "bot",
            content: "Sorry, that answer could not be processed. Try sending it again.",
          },
        ]);
      } finally {
        setIsLoading(false);
      }
    },
    [inputMessage, isLoading, transcript, jobTitle],
  );

  useEffect(() => {
    if (currentView === "interviewing" && !isLoading) {
      if (timerRef.current) clearTimeout(timerRef.current);
      timerRef.current = setTimeout(() => {
        sendAnswer(true);
      }, 20000);
    }
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, [currentView, isLoading, messages, sendAnswer]);

  useEffect(() => {
    return () => {
      speechService.stopSpeaking();
      speechService.stopListening();
    };
  }, []);

  const endInterviewAndGetFeedback = async () => {
    speechService.stopSpeaking();
    speechService.stopListening();
    setIsListening(false);
    setIsLoading(true);
    setCurrentView("feedback");
    if (timerRef.current) clearTimeout(timerRef.current);

    const hasUserResponses = transcript.some((item) => item.speaker === "USER");

    if (!hasUserResponses) {
      setFeedback({
        overall_feedback:
          "You ended the session before answering a question, so there is no transcript to score. Start another interview and answer at least one question to get a report.",
        strengths: [],
        areas_for_improvement: [],
      });
      setIsLoading(false);
      return;
    }

    try {
      const transcriptText = transcript.map((t) => `${t.speaker}: ${t.text}`).join("\n\n");
      const prompt = `You are an expert HR manager and interview coach. Analyze the interview transcript for a "${jobTitle}" position. Provide a detailed performance report.\n\nTRANSCRIPT:\n\n${transcriptText}\n\nReturn ONLY a valid JSON object: { "clarity_confidence_score": number(1-100), "star_method_score": number(1-100), "keyword_score": number(1-100), "overall_feedback": "string", "strengths": ["string"], "areas_for_improvement": ["string"] }`;
      const responseText = await generateAIResponse(prompt, "", "resume");
      const result = JSON.parse(responseText) as InterviewFeedback;

      if (currentSessionId && getToken()) {
        try {
          await api.put(`/api/interviews/${currentSessionId}`, {
            status: "completed",
            feedback: result,
            transcript: transcript.map((t) => ({ speaker: t.speaker, content: t.text })),
          });
          setSaved(true);
        } catch (caught) {
          console.error("Could not save interview feedback:", caught);
          setSaved(false);
        }
      }

      setFeedback(result);
    } catch (caught) {
      console.error("Feedback error:", caught);
      setFeedback({ error: "Could not generate feedback. Please try again." });
    } finally {
      setIsLoading(false);
    }
  };

  const handleListen = useCallback(() => {
    if (!recognition) return;
    if (isListening) {
      recognition.stop();
    } else {
      finalTranscriptRef.current = inputMessage ? `${inputMessage} ` : "";
      recognition.start();
    }
    recognition.onstart = () => setIsListening(true);
    recognition.onresult = (event) => {
      let interimTranscript = "";
      for (let i = event.resultIndex; i < event.results.length; ++i) {
        if (event.results[i].isFinal) {
          finalTranscriptRef.current += `${event.results[i][0].transcript}. `;
        } else {
          interimTranscript += event.results[i][0].transcript;
        }
      }
      setInputMessage(finalTranscriptRef.current + interimTranscript);
      if (timerRef.current) clearTimeout(timerRef.current);
    };
    recognition.onerror = (event) => console.error("Speech recognition error:", event.error);
    recognition.onend = () => setIsListening(false);
  }, [isListening, inputMessage]);

  const reset = () => {
    speechService.stopSpeaking();
    speechService.stopListening();
    setJobTitle("");
    setMessages([]);
    setTranscript([]);
    setFeedback(null);
    setCurrentSessionId(null);
    setSaved(false);
    setFormError(null);
    setCurrentView("setup");
  };

  const renderView = () => {
    switch (currentView) {
      case "interviewing":
        return (
          <InterviewSessionView
            {...{
              messages,
              isLoading,
              inputMessage,
              setInputMessage,
              isListening,
              handleListen,
              sendAnswer,
              endInterviewAndGetFeedback,
              jobTitle,
              supportsSpeech,
            }}
          />
        );
      case "feedback":
        return (
          <InterviewFeedbackView {...{ feedback, isLoading, reset, jobTitle, saved }} />
        );
      case "setup":
      default:
        return (
          <InterviewSetupView
            {...{ jobTitle, setJobTitle, startInterview, formError }}
          />
        );
    }
  };

  return <div className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6">{renderView()}</div>;
}

// --- Child components for each view ---

interface InterviewSetupViewProps {
  jobTitle: string;
  setJobTitle: React.Dispatch<React.SetStateAction<string>>;
  startInterview: () => Promise<void>;
  formError: string | null;
}

function InterviewSetupView({
  jobTitle,
  setJobTitle,
  startInterview,
  formError,
}: InterviewSetupViewProps) {
  return (
    <div>
      <PageHeader
        title="Interview simulator"
        description="Rehearse a role-specific interview with a simulated interviewer. Feedback is generated from the transcript at the end."
      />

      <form
        onSubmit={(event) => {
          event.preventDefault();
          void startInterview();
        }}
        className="max-w-xl rounded-3xl border border-border bg-card shadow-[var(--shadow-card)] p-6"
      >
        <label htmlFor="interview-role" className="rule-label">
          Role
        </label>
        <Input
          id="interview-role"
          value={jobTitle}
          onChange={(event) => setJobTitle(event.target.value)}
          placeholder="Software Engineer at Google"
          autoComplete="off"
          className="mt-2 h-11 text-base md:text-base"
        />
        <p className="mt-2 text-xs leading-relaxed text-muted-foreground">
          Include the company for more specific questions.
        </p>
        <p className="mt-2 text-xs leading-relaxed text-muted-foreground">
          Sessions are saved to your interview history only when you are{" "}
          <Link href="/signin" className="text-primary underline underline-offset-4">
            signed in
          </Link>
          .
        </p>

        {formError ? (
          <p role="alert" className="mt-3 text-sm text-destructive">
            {formError}
          </p>
        ) : null}

        <Button type="submit" size="lg" disabled={!jobTitle.trim()} className="mt-6 w-full">
          Start interview
        </Button>

        <p className="mt-3 text-xs leading-relaxed text-muted-foreground">
          Spoken questions need a browser with a speech engine. Typed answers always work and
          are enough to complete a session.
        </p>
      </form>
    </div>
  );
}

interface InterviewSessionViewProps {
  inputMessage: string;
  setInputMessage: React.Dispatch<React.SetStateAction<string>>;
  isListening: boolean;
  handleListen: () => void;
  sendAnswer: (isTimeout?: boolean) => Promise<void>;
  endInterviewAndGetFeedback: () => Promise<void>;
  jobTitle: string;
  isLoading: boolean;
  messages: InterviewMessage[];
  supportsSpeech: boolean;
}

function InterviewSessionView({
  inputMessage,
  setInputMessage,
  isListening,
  handleListen,
  sendAnswer,
  endInterviewAndGetFeedback,
  jobTitle,
  isLoading,
  messages,
  supportsSpeech,
}: InterviewSessionViewProps) {
  const chatEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  return (
    <div>
      <PageHeader
        title={`Interviewing for ${jobTitle}`}
        description="Answer in your own words. You can end the session at any point to get feedback."
        actions={
          <Button
            type="button"
            variant="destructive"
            size="sm"
            onClick={() => void endInterviewAndGetFeedback()}
            disabled={isLoading}
          >
            End and get feedback
          </Button>
        }
      />

      <div className="grid max-w-5xl gap-4 lg:grid-cols-[minmax(0,260px)_minmax(0,1fr)]">
        <aside className="flex flex-col items-center gap-4 rounded-3xl border border-border bg-card shadow-[var(--shadow-card)] p-6 text-center">
          <Image
            src={interviewerAvatar}
            alt=""
            width={144}
            height={144}
            className="size-36 object-contain"
            aria-hidden="true"
          />
          <div>
            <p className="rule-label">Simulated interviewer</p>
            <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
              Questions are spoken when your browser allows it. The transcript below is the
              record that gets scored.
            </p>
          </div>

          {isLoading ? (
            <Badge variant="secondary" className="gap-2">
              <Loader2 className="size-3.5 animate-spin" aria-hidden="true" />
              Analysing answer
            </Badge>
          ) : isListening ? (
            <Badge variant="secondary" className="gap-2">
              <span className="size-2 rounded-full bg-destructive" aria-hidden="true" />
              Listening
            </Badge>
          ) : (
            <Badge variant="secondary" className="gap-2">
              <span className="size-2 rounded-full bg-success" aria-hidden="true" />
              Ready
            </Badge>
          )}
        </aside>

        <section className="flex min-h-[480px] flex-col overflow-hidden rounded-3xl border border-border bg-card shadow-[var(--shadow-card)]">
          <div className="border-b border-border px-4 py-3">
            <p className="rule-label">Live transcript</p>
          </div>

          <div
            className="flex-1 space-y-3 overflow-y-auto p-4 sm:p-6"
            role="log"
            aria-live="polite"
            aria-label="Interview transcript"
          >
            {messages.map((message) => (
              <div
                key={message.id}
                className={`flex ${message.type === "user" ? "justify-end" : "justify-start"}`}
              >
                <div
                  className={`max-w-[85%] rounded-lg px-4 py-3 ${
                    message.type === "user"
                      ? "bg-primary text-primary-foreground"
                      : "border border-border bg-secondary text-secondary-foreground"
                  }`}
                >
                  <p className="whitespace-pre-wrap text-sm leading-relaxed">{message.content}</p>
                </div>
              </div>
            ))}
            <div ref={chatEndRef} />
          </div>

          <div className="border-t border-border p-4">
            <div className="flex items-end gap-2">
              <Textarea
                value={inputMessage}
                onChange={(event) => setInputMessage(event.target.value)}
                onKeyDown={(event) => {
                  if (event.key === "Enter" && !event.shiftKey) {
                    event.preventDefault();
                    void sendAnswer();
                  }
                }}
                placeholder={isListening ? "Listening…" : "Type or dictate your answer"}
                className="min-h-11 flex-1 resize-none"
                rows={1}
                aria-label="Your answer"
              />
              {supportsSpeech ? (
                <Button
                  type="button"
                  variant={isListening ? "destructive" : "secondary"}
                  size="icon"
                  onClick={handleListen}
                  disabled={isLoading}
                  aria-label={isListening ? "Stop dictation" : "Dictate answer"}
                >
                  <Mic className="size-4" />
                </Button>
              ) : null}
              <Button
                type="button"
                size="icon"
                onClick={() => void sendAnswer()}
                disabled={!inputMessage.trim() || isLoading}
                aria-label="Send answer"
              >
                {isLoading ? (
                  <Loader2 className="size-4 animate-spin" aria-hidden="true" />
                ) : (
                  <Send className="size-4" aria-hidden="true" />
                )}
              </Button>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}

interface InterviewFeedbackViewProps {
  feedback: InterviewFeedback | null;
  isLoading: boolean;
  reset: () => void;
  jobTitle: string;
  saved: boolean;
}

function ScoreCircle({
  score,
  label,
  colorClass,
}: {
  score: number;
  label: string;
  colorClass: string;
}) {
  return (
    <div className="flex flex-col items-center gap-2 text-center">
      <div className="relative size-24">
        <svg
          className="size-full"
          viewBox="0 0 36 36"
          transform="rotate(-90 18 18)"
          aria-hidden="true"
        >
          <path
            className="text-border"
            strokeWidth="2"
            fill="none"
            stroke="currentColor"
            d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
          />
          <path
            className={colorClass}
            strokeWidth="2.5"
            fill="none"
            stroke="currentColor"
            strokeDasharray={`${score}, 100`}
            strokeLinecap="round"
            d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
          />
        </svg>
        <div className="absolute inset-0 flex items-center justify-center">
          <span className="tabular text-xl font-semibold text-foreground">{score}</span>
        </div>
      </div>
      <p className="max-w-[140px] text-xs font-medium text-muted-foreground">{label}</p>
    </div>
  );
}

function InterviewFeedbackView({
  feedback,
  isLoading,
  reset,
  jobTitle,
  saved,
}: InterviewFeedbackViewProps) {
  if (isLoading || !feedback) {
    return (
      <div aria-busy="true" aria-label="Generating interview feedback">
        <div className="mb-8 max-w-3xl">
          <Skeleton className="h-3 w-24" />
          <Skeleton className="mt-4 h-9 w-64 max-w-full" />
          <Skeleton className="mt-3 h-4 w-full max-w-xl" />
        </div>

        <div className="space-y-4">
          <div className="rounded-3xl border border-border bg-card shadow-[var(--shadow-card)] p-6">
            <Skeleton className="h-4 w-40" />
            <div className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-3">
              {[0, 1, 2].map((i) => (
                <div key={i} className="flex flex-col items-center gap-2">
                  <Skeleton className="size-24 rounded-full" />
                  <Skeleton className="h-3 w-28" />
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-3xl border border-border bg-card shadow-[var(--shadow-card)] p-6">
            <Skeleton className="h-4 w-40" />
            <div className="mt-4 space-y-2">
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-11/12" />
              <Skeleton className="h-4 w-2/3" />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <Skeleton className="h-40 rounded-lg" />
            <Skeleton className="h-40 rounded-lg" />
          </div>
        </div>
      </div>
    );
  }

  if (feedback.error) {
    return (
      <div>
        <PageHeader title="Interview feedback" description={jobTitle} />
        <div className="rounded-3xl border border-border bg-card shadow-[var(--shadow-card)] p-6">
          <p className="text-sm text-destructive">{feedback.error}</p>
          <Button type="button" onClick={reset} className="mt-4">
            Try another interview
          </Button>
        </div>
      </div>
    );
  }

  const hasScores =
    feedback.clarity_confidence_score !== undefined ||
    feedback.star_method_score !== undefined ||
    feedback.keyword_score !== undefined;
  const strengths = feedback.strengths ?? [];
  const improvements = feedback.areas_for_improvement ?? [];

  return (
    <div>
      <PageHeader
        title="Interview feedback"
        description={`Performance report for ${jobTitle}. Scores come from this transcript only.`}
        actions={
          <Button type="button" variant="outline" size="sm" onClick={reset}>
            New interview
          </Button>
        }
      />

      <div className="max-w-4xl space-y-4">
        {hasScores ? (
          <section className="rounded-3xl border border-border bg-card shadow-[var(--shadow-card)] p-6">
            <h2 className="flex items-center gap-2 text-base font-semibold tracking-tight text-foreground">
              <BarChart className="size-4 text-muted-foreground" aria-hidden="true" />
              Performance scores
            </h2>
            <div className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-3">
              {feedback.clarity_confidence_score !== undefined ? (
                <ScoreCircle
                  score={feedback.clarity_confidence_score}
                  label="Clarity & confidence"
                  colorClass="text-primary"
                />
              ) : null}
              {feedback.star_method_score !== undefined ? (
                <ScoreCircle
                  score={feedback.star_method_score}
                  label="STAR method"
                  colorClass="text-success"
                />
              ) : null}
              {feedback.keyword_score !== undefined ? (
                <ScoreCircle
                  score={feedback.keyword_score}
                  label="Keyword usage"
                  colorClass="text-info"
                />
              ) : null}
            </div>
          </section>
        ) : null}

        <section className="rounded-3xl border border-border bg-card shadow-[var(--shadow-card)] p-6">
          <h2 className="flex items-center gap-2 text-base font-semibold tracking-tight text-foreground">
            <Briefcase className="size-4 text-muted-foreground" aria-hidden="true" />
            Overall feedback
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-foreground">
            {feedback.overall_feedback}
          </p>
        </section>

        {strengths.length > 0 || improvements.length > 0 ? (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {strengths.length > 0 ? (
              <section className="rounded-3xl border border-border bg-card shadow-[var(--shadow-card)] p-6">
                <h2 className="flex items-center gap-2 text-base font-semibold tracking-tight text-success">
                  <Star className="size-4" aria-hidden="true" />
                  Strengths
                </h2>
                <ul className="mt-3 space-y-2">
                  {strengths.map((item) => (
                    <li key={item} className="flex gap-2 text-sm leading-relaxed text-foreground">
                      <span className="mt-[7px] size-1 shrink-0 rounded-full bg-success" aria-hidden="true" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </section>
            ) : null}

            {improvements.length > 0 ? (
              <section className="rounded-3xl border border-border bg-card shadow-[var(--shadow-card)] p-6">
                <h2 className="flex items-center gap-2 text-base font-semibold tracking-tight text-warning">
                  <ThumbsDown className="size-4" aria-hidden="true" />
                  Areas to improve
                </h2>
                <ul className="mt-3 space-y-2">
                  {improvements.map((item) => (
                    <li key={item} className="flex gap-2 text-sm leading-relaxed text-foreground">
                      <span className="mt-[7px] size-1 shrink-0 rounded-full bg-warning" aria-hidden="true" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </section>
            ) : null}
          </div>
        ) : null}

        {!saved ? (
          <p className="text-xs leading-relaxed text-muted-foreground">
            This report is not saved.{" "}
            <Link href="/signin" className="text-primary underline underline-offset-4">
              Sign in
            </Link>{" "}
            before your next session to keep transcripts and feedback in your interview history.
          </p>
        ) : null}
      </div>
    </div>
  );
}
