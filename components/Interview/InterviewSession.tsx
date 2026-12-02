"use client";

import { useState, useEffect, useRef, useCallback } from 'react';
import type { KeyboardEvent } from 'react';
import {
    Mic, Send, Square, Loader2, Volume2, VolumeX,
    ChevronLeft, Sparkles, User, Bot
} from 'lucide-react';
import { generateAIResponse } from '@/services/ai/openRouterService';
import {
    unlockAudio,
    speak,
    stopSpeaking,
    startListening,
    stopListening,
    isSpeechRecognitionSupported,
} from '@/services/ai/speechService';
import { api, getUserId } from '@/api/client';
import type { Profile } from '@/lib/types';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Textarea } from '@/components/ui/textarea';
import { Skeleton } from '@/components/ui/skeleton';
import { Separator } from '@/components/ui/separator';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';
import InterviewResults from './InterviewResults';
import type { InterviewResult } from './InterviewResults';
import type { InterviewConfig } from './InterviewSetup';

export interface InterviewProfile extends Profile {
    current_role?: string;
    career_goals?: string;
}

interface ChatMessage {
    id: number;
    role: 'ai' | 'user';
    content: string;
}

interface ConversationTurn {
    role: 'user' | 'assistant';
    content: string;
}

interface InterviewSessionProps {
    config: InterviewConfig;
    profile: InterviewProfile | null;
    onEnd: () => void;
}

// ─── Status enum ─────────────────────────────────────────────────────────────
const STATUS = {
    IDLE: 'idle',           // Before "Start Interview" is clicked
    LOADING: 'loading',     // Waiting for AI response
    SPEAKING: 'speaking',   // AI is speaking via TTS
    LISTENING: 'listening', // Mic is open, STT active
    READY: 'ready',         // Mic off, user can type / click
};

// ─── Build the system prompt from the setup config ───────────────────────────
function buildSystemPrompt({ jobTitle, company, experienceLevel, jobDescription }: InterviewConfig, profile: InterviewProfile | null) {
    const profileContext = profile?.skills?.length || profile?.current_role || profile?.career_goals
        ? `
Candidate's profile (use this to tailor question difficulty and relevance, don't just recite it back):
${profile?.current_role ? `- Current role: ${profile.current_role}` : ''}
${profile?.skills?.length ? `- Stated skills: ${profile.skills.join(', ')}` : ''}
${profile?.career_goals ? `- Career goals: ${profile.career_goals}` : ''}
`
        : '';

    return `You are an expert technical and behavioral interviewer conducting a real mock interview.

Role being interviewed for: ${jobTitle}
Company: ${company}
Candidate experience level: ${experienceLevel}
Job description:
"""
${jobDescription}
"""
${profileContext}
Instructions:
- Ask ONE focused interview question at a time. Never ask multiple questions in the same message.
- Start with a warm, brief greeting and then ask your first question directly.
- After the candidate answers, acknowledge briefly (1 sentence max), then ask the next question.
- Mix behavioral (STAR-method) and role-specific technical questions relevant to the JD above.
- Keep your messages concise and conversational — this is a voice interview.
- Do NOT use markdown headers, bullet points, or formatting. Plain text only.
- After roughly 8–10 questions, conclude the interview warmly and provide 2–3 sentences of constructive feedback.`;
}

// ─── Message bubble ───────────────────────────────────────────────────────────
function ChatBubble({ message }: { message: ChatMessage }) {
    const isAI = message.role === 'ai';
    return (
        <div className={`flex items-end gap-3 ${isAI ? 'justify-start' : 'justify-end'}`}>
            {isAI && (
                <div className="flex size-8 shrink-0 items-center justify-center rounded-full border border-border bg-card">
                    <Bot className="size-4 text-muted-foreground" aria-hidden />
                </div>
            )}
            <div
                className={[
                    'max-w-[78%] rounded-lg px-4 py-3 text-sm leading-relaxed',
                    isAI
                        ? 'rounded-bl-sm border border-border bg-muted text-foreground'
                        : 'rounded-br-sm bg-primary text-primary-foreground',
                ].join(' ')}
            >
                {message.content}
            </div>
            {!isAI && (
                <div className="flex size-8 shrink-0 items-center justify-center rounded-full border border-border bg-secondary">
                    <User className="size-4 text-muted-foreground" aria-hidden />
                </div>
            )}
        </div>
    );
}

// ─── Animated mic orb ────────────────────────────────────────────────────────
function MicOrb() {
    return (
        <div className="relative flex size-6 items-center justify-center">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-destructive opacity-60" />
            <Mic className="relative size-4 text-destructive" aria-hidden />
        </div>
    );
}

// ─── Main Component ───────────────────────────────────────────────────────────
export default function InterviewSession({ config, profile, onEnd }: InterviewSessionProps) {
    const systemPrompt = buildSystemPrompt(config, profile);

    const [status, setStatus] = useState(STATUS.IDLE);
    const [messages, setMessages] = useState<ChatMessage[]>([]);
    const [inputText, setInputText] = useState('');
    const [isMuted, setIsMuted] = useState(false);
    const [results, setResults] = useState<InterviewResult | null>(null);
    const [isGeneratingResults, setIsGeneratingResults] = useState(false);
    const [error, setError] = useState<string | null>(null);

    // conversationHistory holds the raw [{role, content}] array we send to AI.
    const conversationHistory = useRef<ConversationTurn[]>([]);
    const chatEndRef = useRef<HTMLDivElement | null>(null);
    const inputRef = useRef<HTMLTextAreaElement | null>(null);
    const startedAtRef = useRef<number | null>(null);

    // ── Auto-scroll chat ──────────────────────────────────────────────────────
    useEffect(() => {
        chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [messages]);

    // ── Cleanup on unmount ────────────────────────────────────────────────────
    useEffect(() => {
        return () => {
            stopSpeaking();
            stopListening();
        };
    }, []);

    // ── Append a message to chat ──────────────────────────────────────────────
    const addMessage = useCallback((role: 'ai' | 'user', content: string) => {
        setMessages((prev) => [...prev, { role, content, id: Date.now() + Math.random() }]);
    }, []);

    // ── Speak AI text then transition to READY ────────────────────────────────
    const speakAIMessage = useCallback(
        (text: string) => {
            if (isMuted) {
                setStatus(STATUS.READY);
                return;
            }
            setStatus(STATUS.SPEAKING);
            speak(text, () => {
                setStatus(STATUS.READY);
            });
        },
        [isMuted]
    );

    // ── Fetch AI response and handle the reply ────────────────────────────────
    const fetchAIResponse = useCallback(
        async (userMessageContent: string | null) => {
            setStatus(STATUS.LOADING);

            // Build the user turn for history (if there is one)
            if (userMessageContent) {
                conversationHistory.current.push({ role: 'user', content: userMessageContent });
            }

            // Build a single prompt from the full history for openRouterService
            const conversationPrompt = conversationHistory.current
                .map((m) => `${m.role === 'user' ? 'Candidate' : 'Interviewer'}: ${m.content}`)
                .join('\n\n');

            // One silent retry before surfacing an error — free-tier model
            // congestion is transient and often clears within a couple seconds,
            // and this call (especially the opening greeting) is high-visibility.
            for (let attempt = 0; attempt < 2; attempt++) {
                try {
                    const aiText = await generateAIResponse(conversationPrompt, systemPrompt, 'interview');
                    conversationHistory.current.push({ role: 'assistant', content: aiText });
                    addMessage('ai', aiText);
                    speakAIMessage(aiText);
                    return;
                } catch (err) {
                    if (attempt === 0) {
                        console.warn('[InterviewSession] AI call failed, retrying once:', err);
                        await new Promise((r) => setTimeout(r, 2000));
                        continue;
                    }
                    console.error('[InterviewSession] AI error:', err);
                    const errorMsg = 'I hit a connection issue. Please try that answer again.';
                    addMessage('ai', errorMsg);
                    speakAIMessage(errorMsg);
                }
            }
        },
        [systemPrompt, addMessage, speakAIMessage]
    );

    // ── "Start Interview" button handler ──────────────────────────────────────
    const handleStart = () => {
        // THIS MUST be called synchronously in the click handler to unlock audio.
        unlockAudio();
        startedAtRef.current = Date.now();
        setError(null);
        fetchAIResponse(null); // First turn – no user message yet
    };

    // ── Submit a user answer ──────────────────────────────────────────────────
    const handleSubmit = useCallback(
        (text?: string) => {
            const trimmed = (text || inputText).trim();
            if (!trimmed || status === STATUS.LOADING || status === STATUS.SPEAKING) return;

            stopListening();
            setError(null);
            addMessage('user', trimmed);
            setInputText('');
            fetchAIResponse(trimmed);
        },
        [inputText, status, addMessage, fetchAIResponse]
    );

    const endInterviewAndGetFeedback = async () => {
        stopSpeaking();
        stopListening();
        setError(null);

        const hasUserResponses = messages.some(m => m.role === 'user');
        if (!hasUserResponses) {
            setError('Answer at least one question before ending the session.');
            return;
        }

        setIsGeneratingResults(true);

        try {
            const transcriptText = messages
                .map(m => `${m.role === 'user' ? 'Candidate' : 'Interviewer'}: ${m.content}`)
                .join('\n\n');

            const prompt = `You are an expert HR manager and technical interview coach.
Analyze the following interview transcript for a "${config.jobTitle}" position at "${config.company}".
Provide a detailed performance report.

TRANSCRIPT:
"""
${transcriptText}
"""

Score these three dimensions specifically:
- clarity: how clearly and concisely the candidate communicated their ideas.
- starStructure: how well behavioral answers followed the Situation/Task/Action/Result structure.
- keywordDensity: how well the candidate used role- and domain-relevant technical terms and keywords for "${config.jobTitle}".

Return ONLY a valid JSON object matching this schema. Do not include any markdown formatting, headers, backticks, or text outside the JSON:
{
  "overallScore": number (1-100),
  "scores": {
    "clarity": number (1-100),
    "starStructure": number (1-100),
    "keywordDensity": number (1-100)
  },
  "strengths": ["string", "string", "string"],
  "weakPoints": ["string", "string", "string"],
  "suggestions": ["string", "string", "string"],
  "weakTopics": ["string", "string"]
}`;

            const responseText = await generateAIResponse(prompt, "", "resume");
            const cleanText = responseText.replace(/```json|```/g, '').trim();
            const result = JSON.parse(cleanText) as InterviewResult;

            const timeTaken = startedAtRef.current
                ? // eslint-disable-next-line react-hooks/purity -- measured when the candidate leaves
                  Math.max(1, Math.round((Date.now() - startedAtRef.current) / 1000))
                : 0;

            await saveSession(result, "Session ended by candidate.", timeTaken);
            setResults(result);
        } catch (feedbackError) {
            console.error("Feedback generation error:", feedbackError);
            setError("We couldn't generate your report. Check your connection and try again.");
        } finally {
            setIsGeneratingResults(false);
        }
    };

    // ── Persist a completed session to Supabase ─────────────────
    const saveSession = async (result: InterviewResult, feedbackNote: string, timeTaken: number) => {
        try {
            const userId = getUserId();
            if (!userId || userId === 'demo_user') return;
            await api.post('/api/interviews', {
                userId,
                interviewType: 'custom',
                customRole: config.jobTitle,
                config: config,
                overallScore: result.overallScore,
                scores: result.scores,
                transcript: messages.map(m => ({ speaker: m.role === 'user' ? 'USER' : 'INTERVIEWER', content: m.content })),
                feedback: { overall_feedback: feedbackNote },
                strengths: result.strengths,
                weakPoints: result.weakPoints,
                suggestions: result.suggestions,
                weakTopics: result.weakTopics,
                questionsAttempted: messages.filter(m => m.role === 'user').length,
                questionsTotal: messages.filter(m => m.role === 'ai').length,
                timeTaken,
                status: 'completed'
            });
        } catch (saveErr) {
            console.error("Failed to save session to DB:", saveErr);
        }
    };

    // ── Mic toggle ────────────────────────────────────────────────────────────
    const handleMicToggle = useCallback(() => {
        if (status === STATUS.LISTENING) {
            stopListening();
            const current = inputText.trim();
            if (current) {
                handleSubmit(current);
            } else {
                setStatus(STATUS.READY);
            }
            return;
        }

        if (status !== STATUS.READY) return;

        setInputText('');
        const supported = startListening(
            // onResult – update input live
            (transcript) => {
                setInputText(transcript);
            },
            // onSilence – auto-submit
            (finalTranscript) => {
                setStatus(STATUS.READY); // silence cb fires after stopListening inside service
                if (finalTranscript.trim()) {
                    addMessage('user', finalTranscript.trim());
                    setInputText('');
                    fetchAIResponse(finalTranscript.trim());
                } else {
                    setStatus(STATUS.READY);
                }
            }
        );

        if (supported) setStatus(STATUS.LISTENING);
    }, [status, inputText, handleSubmit, addMessage, fetchAIResponse]);

    // ── Mute / unmute ─────────────────────────────────────────────────────────
    const handleMuteToggle = () => {
        if (!isMuted) {
            stopSpeaking();
            setIsMuted(true);
            if (status === STATUS.SPEAKING) setStatus(STATUS.READY);
        } else {
            setIsMuted(false);
        }
    };

    // ── Keyboard send ─────────────────────────────────────────────────────────
    const handleKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            handleSubmit();
        }
    };

    // ── Derived booleans ──────────────────────────────────────────────────────
    const isInputDisabled = status === STATUS.IDLE || status === STATUS.LOADING || status === STATUS.SPEAKING;
    const isMicDisabled = status === STATUS.IDLE || status === STATUS.LOADING || status === STATUS.SPEAKING;
    const micSupported = isSpeechRecognitionSupported();

    if (isGeneratingResults) {
        return (
            <div className="fixed inset-0 z-[110] overflow-y-auto bg-background">
                <div className="mx-auto w-full max-w-3xl space-y-6 px-4 py-10 sm:px-6" aria-busy="true" aria-label="Generating your report">
                    <div className="text-center">
                        <p className="rule-label">Interview complete</p>
                        <h2 className="mt-2 text-2xl font-semibold tracking-tight text-foreground">
                            Generating your report
                        </h2>
                        <p className="mx-auto mt-2 max-w-sm text-sm text-muted-foreground">
                            Scoring clarity, structure and role keywords from your transcript.
                        </p>
                    </div>
                    <div className="rounded-3xl border border-border bg-card shadow-[var(--shadow-card)] p-6">
                        <Skeleton className="mx-auto h-20 w-32" />
                        <Skeleton className="mx-auto mt-4 h-4 w-48" />
                        <div className="mt-8 grid gap-3 sm:grid-cols-3">
                            <Skeleton className="h-24 rounded-md" />
                            <Skeleton className="h-24 rounded-md" />
                            <Skeleton className="h-24 rounded-md" />
                        </div>
                    </div>
                    <div className="grid gap-4 md:grid-cols-2">
                        <Skeleton className="h-48 rounded-lg" />
                        <Skeleton className="h-48 rounded-lg" />
                    </div>
                </div>
            </div>
        );
    }

    if (results) {
        return (
            <div className="fixed inset-0 z-[100] overflow-y-auto bg-background text-foreground">
                <InterviewResults
                    results={results}
                    interviewType={config.jobTitle}
                    onRetry={() => {
                        setResults(null);
                        setMessages([]);
                        conversationHistory.current = [];
                        setStatus(STATUS.IDLE);
                    }}
                    onClose={() => {
                        onEnd();
                    }}
                />
            </div>
        );
    }

    return (
        <div className="fixed inset-0 z-[100] flex flex-col bg-background text-foreground">
            {/* ── TOP BAR ──────────────────────────────────────────────────── */}
            <header className="flex shrink-0 flex-wrap items-center justify-between gap-3 border-b border-border bg-background/95 px-4 py-3 backdrop-blur md:px-6">
                <div className="flex min-w-0 items-center gap-2 sm:gap-3">
                    <Button
                        id="interview-session-back"
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={() => {
                            stopSpeaking();
                            stopListening();
                            onEnd();
                        }}
                    >
                        <ChevronLeft className="size-4" aria-hidden />
                        <span className="hidden sm:inline">Exit</span>
                    </Button>
                    <Separator orientation="vertical" className="h-5" />
                    <div className="flex min-w-0 items-center gap-2">
                        <span className="flex size-7 shrink-0 items-center justify-center rounded-md border border-border bg-card">
                            <Sparkles className="size-3.5 text-primary" aria-hidden />
                        </span>
                        <div className="min-w-0">
                            <p className="truncate text-xs font-medium leading-none text-foreground">{config.jobTitle}</p>
                            <p className="mt-1 truncate text-xs leading-none text-muted-foreground">{config.company}</p>
                        </div>
                    </div>
                </div>

                <div className="flex items-center gap-2">
                    {/* End Interview Button */}
                    {status !== STATUS.IDLE && (
                        <Button
                            id="interview-end-btn"
                            type="button"
                            variant="destructive"
                            size="sm"
                            onClick={endInterviewAndGetFeedback}
                        >
                            <Square className="size-3 fill-current" aria-hidden />
                            <span className="hidden sm:inline">End interview</span>
                        </Button>
                    )}

                    {/* Status pill */}
                    <Badge variant="outline" className={[
                        'gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium',
                        status === STATUS.IDLE && 'border-border bg-muted text-muted-foreground',
                        status === STATUS.LOADING && 'border-warning/30 bg-warning/10 text-warning',
                        status === STATUS.SPEAKING && 'border-info/30 bg-info/10 text-info',
                        status === STATUS.LISTENING && 'border-destructive/30 bg-destructive/10 text-destructive',
                        status === STATUS.READY && 'border-success/30 bg-success/10 text-success',
                    ].filter(Boolean).join(' ')}>
                        <span className={[
                            'size-1.5 rounded-full',
                            status === STATUS.LOADING && 'bg-warning animate-pulse',
                            status === STATUS.SPEAKING && 'bg-info animate-pulse',
                            status === STATUS.LISTENING && 'bg-destructive animate-ping',
                            status === STATUS.READY && 'bg-success',
                            status === STATUS.IDLE && 'bg-muted-foreground',
                        ].filter(Boolean).join(' ')} />
                        {status === STATUS.IDLE && 'Ready'}
                        {status === STATUS.LOADING && 'Thinking'}
                        {status === STATUS.SPEAKING && 'Speaking'}
                        {status === STATUS.LISTENING && 'Listening'}
                        {status === STATUS.READY && 'Your turn'}
                    </Badge>

                    {/* Mute toggle */}
                    <Tooltip>
                        <TooltipTrigger asChild>
                            <Button
                                id="interview-mute-toggle"
                                type="button"
                                variant="ghost"
                                size="icon"
                                onClick={handleMuteToggle}
                                title={isMuted ? 'Unmute AI voice' : 'Mute AI voice'}
                            >
                                {isMuted
                                    ? <VolumeX className="size-4 text-muted-foreground" aria-hidden />
                                    : <Volume2 className="size-4 text-foreground" aria-hidden />}
                            </Button>
                        </TooltipTrigger>
                        <TooltipContent>{isMuted ? 'Unmute AI voice' : 'Mute AI voice'}</TooltipContent>
                    </Tooltip>
                </div>
            </header>

            {/* ── CHAT AREA ─────────────────────────────────────────────────── */}
            <main className="flex-1 space-y-4 overflow-y-auto px-4 py-6 md:px-8">

                {/* START screen */}
                {status === STATUS.IDLE && messages.length === 0 && (
                    <div className="flex h-full min-h-[300px] flex-col items-center justify-center gap-6">
                        <span className="flex size-16 items-center justify-center rounded-3xl border border-border bg-card shadow-[var(--shadow-card)]">
                            <Bot className="size-8 text-muted-foreground" aria-hidden />
                        </span>
                        <div className="max-w-sm text-center">
                            <h2 className="text-xl font-semibold text-foreground">Ready when you are</h2>
                            <p className="mt-2 text-sm text-muted-foreground">
                                Your AI interviewer is prepared. Starting the session unlocks audio and begins
                                the first question.
                            </p>
                        </div>
                        <Button
                            id="interview-start-btn"
                            type="button"
                            size="lg"
                            onClick={handleStart}
                        >
                            <Sparkles className="size-4" aria-hidden />
                            Start interview
                        </Button>
                    </div>
                )}

                {/* Chat messages */}
                {messages.map((msg) => (
                    <ChatBubble key={msg.id} message={msg} />
                ))}

                {/* Loading indicator */}
                {status === STATUS.LOADING && (
                    <div className="flex items-end justify-start gap-3">
                        <div className="flex size-8 shrink-0 items-center justify-center rounded-full border border-border bg-card">
                            <Bot className="size-4 text-muted-foreground" aria-hidden />
                        </div>
                        <div className="flex items-center gap-1.5 rounded-lg rounded-bl-sm border border-border bg-muted px-4 py-3">
                            <span className="size-1.5 animate-pulse rounded-full bg-muted-foreground [animation-delay:0ms]" />
                            <span className="size-1.5 animate-pulse rounded-full bg-muted-foreground [animation-delay:150ms]" />
                            <span className="size-1.5 animate-pulse rounded-full bg-muted-foreground [animation-delay:300ms]" />
                        </div>
                    </div>
                )}

                <div ref={chatEndRef} />
            </main>

            {/* ── BOTTOM INPUT AREA ─────────────────────────────────────────── */}
            <footer className="shrink-0 border-t border-border bg-card px-4 py-4 md:px-6">
                {/* Listening indicator banner */}
                {status === STATUS.LISTENING && (
                    <div className="mb-3 flex items-center gap-2 rounded-md border border-destructive/30 bg-destructive/5 px-3 py-2">
                        <MicOrb />
                        <span className="text-xs font-medium text-destructive">
                            Listening. Speak your answer — it sends after 2.5 s of silence.
                        </span>
                    </div>
                )}

                {error ? (
                    <p role="alert" className="mb-3 text-sm text-destructive">{error}</p>
                ) : null}

                <div className="flex items-end gap-2 sm:gap-3">
                    {/* Text input */}
                    <div className="relative flex-1">
                        <Textarea
                            id="interview-text-input"
                            ref={inputRef}
                            rows={1}
                            value={inputText}
                            onChange={(e) => setInputText(e.target.value)}
                            onKeyDown={handleKeyDown}
                            disabled={isInputDisabled}
                            placeholder={
                                status === STATUS.IDLE
                                    ? 'Start the interview to answer'
                                    : status === STATUS.SPEAKING
                                    ? 'AI is speaking'
                                    : status === STATUS.LOADING
                                    ? 'AI is thinking'
                                    : status === STATUS.LISTENING
                                    ? 'Speak or type your answer'
                                    : 'Type your answer or use the mic'
                            }
                            className={[
                                'max-h-[140px] min-h-[46px] resize-none leading-relaxed',
                                status === STATUS.LISTENING && 'border-destructive/50',
                            ].filter(Boolean).join(' ')}
                            style={{ overflowY: 'auto' }}
                        />
                    </div>

                    {/* Mic button */}
                    {micSupported && (
                        <Button
                            id="interview-mic-btn"
                            type="button"
                            variant={status === STATUS.LISTENING ? 'destructive' : 'outline'}
                            size="icon"
                            onClick={handleMicToggle}
                            disabled={isMicDisabled}
                            title={status === STATUS.LISTENING ? 'Stop and send' : 'Start speaking'}
                        >
                            {status === STATUS.LISTENING
                                ? <Square className="size-4 fill-current" aria-hidden />
                                : <Mic className="size-4" aria-hidden />}
                        </Button>
                    )}

                    {/* Send button */}
                    <Button
                        id="interview-send-btn"
                        type="button"
                        size="icon"
                        onClick={() => handleSubmit()}
                        disabled={isInputDisabled || !inputText.trim()}
                        title="Send answer"
                    >
                        {status === STATUS.LOADING
                            ? <Loader2 className="size-4 animate-spin" aria-hidden />
                            : <Send className="size-4" aria-hidden />}
                    </Button>
                </div>

                <p className="mt-2 text-center text-xs text-muted-foreground">
                    Press <kbd className="rounded border border-border bg-muted px-1 py-0.5 font-mono text-xs">Enter</kbd> to send
                    <span className="mx-1.5">·</span>
                    <kbd className="rounded border border-border bg-muted px-1 py-0.5 font-mono text-xs">Shift + Enter</kbd> for a new line
                </p>
            </footer>
        </div>
    );
}
