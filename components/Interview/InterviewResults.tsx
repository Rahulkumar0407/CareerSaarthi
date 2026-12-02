"use client";

import { Trophy, AlertTriangle, CheckCircle, ArrowRight, RotateCcw, TrendingUp, Brain, Award, BarChart3, GraduationCap, MessageCircle, ListChecks, Hash, Info } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import Link from 'next/link';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';

export interface InterviewResult {
    overallScore?: number;
    scores?: {
        clarity?: number;
        starStructure?: number;
        keywordDensity?: number;
    };
    problems?: unknown[];
    patternsAsked?: unknown[];
    strengths?: string[];
    weakPoints?: string[];
    suggestions?: string[];
    weakTopics?: string[];
    timeTaken?: number;
    questionsAttempted?: number;
    questionsTotal?: number;
}

interface InterviewResultsProps {
    results: InterviewResult | null;
    interviewType: string;
    onRetry: () => void;
    onClose: () => void;
}

const scoreTone = (score: number) =>
    score >= 80 ? 'text-success' : score >= 60 ? 'text-warning' : 'text-destructive';

const scoreBar = (score: number) =>
    score >= 80 ? 'bg-success' : score >= 60 ? 'bg-warning' : 'bg-destructive';

const scoreMessage = (score: number) => {
    if (score >= 80) return 'Strong session — you are close to interview ready.';
    if (score >= 60) return 'A solid effort with clear room to sharpen.';
    if (score >= 40) return 'Useful practice. Focus on structure and specifics next.';
    return 'Early days. Review the feedback and run another session.';
};

export default function InterviewResults({
    results,
    interviewType,
    onRetry,
    onClose
}: InterviewResultsProps) {
    if (!results) return null;

    const {
        overallScore = 0,
        scores = {},
        strengths = [],
        weakPoints = [],
        suggestions = [],
        timeTaken = 0,
        questionsAttempted = 0,
        questionsTotal = 0
    } = results;

    const sectionScores = {
        clarity: scores.clarity || overallScore,
        starStructure: scores.starStructure || overallScore,
        keywordDensity: scores.keywordDensity || overallScore
    };

    const scoreDimensions: {
        key: keyof typeof sectionScores;
        label: string;
        caption: string;
        icon: LucideIcon;
    }[] = [
        { key: 'clarity', label: 'Clarity', caption: 'How clearly and concisely you communicated your answers.', icon: MessageCircle },
        { key: 'starStructure', label: 'STAR structure', caption: 'Situation → Task → Action → Result. A framework for structuring behavioural answers so interviewers can follow your story.', icon: ListChecks },
        { key: 'keywordDensity', label: 'Role keywords', caption: 'How much role-relevant terminology showed up in your answers.', icon: Hash },
    ];

    return (
        <div className="mx-auto w-full max-w-4xl px-4 py-10 sm:px-6">
            <div className="text-center">
                <Badge variant="outline" className="gap-1.5 border-border text-muted-foreground">
                    <Trophy className="size-3.5" aria-hidden />
                    Interview complete
                </Badge>
                <h1 className="mt-4 text-3xl font-medium tracking-[-0.03em] text-foreground sm:text-4xl">
                    Performance report
                </h1>
                <p className="mt-2 text-sm text-muted-foreground">{interviewType}</p>
            </div>

            <Card className="mt-8 gap-0 rounded-3xl border border-border bg-card shadow-[var(--shadow-card)] p-6 text-center sm:p-8">
                <p className={`tabular text-6xl font-semibold tracking-tight ${scoreTone(overallScore)}`}>
                    {overallScore}
                    <span className="ml-1 text-xl font-normal text-muted-foreground">/ 100</span>
                </p>
                <p className="mt-3 text-base font-medium text-foreground">{scoreMessage(overallScore)}</p>

                <div className="mt-8 grid grid-cols-1 gap-3 sm:grid-cols-3">
                    <div className="rounded-md border border-border p-4">
                        <p className="rule-label">Questions attempted</p>
                        <p className="tabular mt-1 text-lg font-semibold text-foreground">
                            {questionsAttempted}/{questionsTotal}
                        </p>
                    </div>
                    <div className="rounded-md border border-border p-4">
                        <p className="rule-label">Time taken</p>
                        <p className="tabular mt-1 text-lg font-semibold text-foreground">
                            {Math.floor(timeTaken / 60)} min
                        </p>
                    </div>
                    <div className="rounded-md border border-border p-4">
                        <p className="rule-label">Overall score</p>
                        <p className={`tabular mt-1 text-lg font-semibold ${scoreTone(overallScore)}`}>
                            {overallScore}%
                        </p>
                    </div>
                </div>
            </Card>

            <Card className="mt-6 gap-0 rounded-3xl border border-border bg-card shadow-[var(--shadow-card)] p-6 sm:p-8">
                <h2 className="flex items-center gap-2 text-sm font-semibold text-foreground">
                    <BarChart3 className="size-4 text-primary" aria-hidden />
                    Score breakdown
                </h2>
                <p className="mt-1 text-xs text-muted-foreground">What each score below measures:</p>
                <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-3">
                    {scoreDimensions.map(({ key, label, caption, icon: Icon }) => {
                        const score = sectionScores[key];
                        return (
                            <div key={key} className="rounded-md border border-border p-5">
                                <div className="flex items-center justify-between gap-2">
                                    <span className="flex items-center gap-2 text-xs font-medium text-muted-foreground">
                                        <Icon className="size-4" aria-hidden />
                                        {label}
                                    </span>
                                    <span className={`tabular text-xl font-semibold ${scoreTone(score)}`}>{score}</span>
                                </div>
                                <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-secondary">
                                    <div
                                        className={`h-full rounded-full ${scoreBar(score)}`}
                                        style={{ width: `${Math.max(0, Math.min(100, score))}%` }}
                                    />
                                </div>
                                <p className="mt-3 flex items-start gap-1.5 text-xs leading-relaxed text-muted-foreground">
                                    <Info className="mt-0.5 size-3 shrink-0" aria-hidden />
                                    {caption}
                                </p>
                            </div>
                        );
                    })}
                </div>
            </Card>

            <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-2">
                <Card className="gap-0 rounded-3xl border border-border bg-card shadow-[var(--shadow-card)] p-6">
                    <h2 className="flex items-center gap-2 text-sm font-semibold text-foreground">
                        <Award className="size-4 text-success" aria-hidden />
                        Key strengths
                    </h2>
                    <ul className="mt-4 space-y-2">
                        {strengths.map((strength, index) => (
                            <li key={index} className="flex items-start gap-3 rounded-md border border-border p-3">
                                <CheckCircle className="mt-0.5 size-4 shrink-0 text-success" aria-hidden />
                                <span className="text-sm text-foreground/90">{strength}</span>
                            </li>
                        ))}
                        {strengths.length === 0 ? (
                            <li className="text-sm text-muted-foreground">No strengths recorded.</li>
                        ) : null}
                    </ul>
                </Card>

                <Card className="gap-0 rounded-3xl border border-border bg-card shadow-[var(--shadow-card)] p-6">
                    <h2 className="flex items-center gap-2 text-sm font-semibold text-foreground">
                        <Brain className="size-4 text-warning" aria-hidden />
                        Growth areas
                    </h2>
                    <ul className="mt-4 space-y-2">
                        {weakPoints.map((weakPoint, index) => (
                            <li key={index} className="flex items-start gap-3 rounded-md border border-border p-3">
                                <AlertTriangle className="mt-0.5 size-4 shrink-0 text-warning" aria-hidden />
                                <span className="text-sm text-foreground/90">{weakPoint}</span>
                            </li>
                        ))}
                        {weakPoints.length === 0 ? (
                            <li className="text-sm text-muted-foreground">No growth areas recorded.</li>
                        ) : null}
                    </ul>
                </Card>
            </div>

            <Card className="mt-6 gap-0 rounded-3xl border border-border bg-card shadow-[var(--shadow-card)] p-6 sm:p-8">
                <h2 className="flex items-center gap-2 text-sm font-semibold text-foreground">
                    <GraduationCap className="size-4 text-primary" aria-hidden />
                    Next steps
                </h2>
                <ul className="mt-4 grid grid-cols-1 gap-2 md:grid-cols-2">
                    {suggestions.map((suggestion, index) => (
                        <li key={index} className="flex items-start gap-3 rounded-md border border-border p-3">
                            <TrendingUp className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden />
                            <span className="text-sm text-foreground/90">{suggestion}</span>
                        </li>
                    ))}
                    {suggestions.length === 0 ? (
                        <li className="text-sm text-muted-foreground">No suggestions recorded.</li>
                    ) : null}
                </ul>
            </Card>

            <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
                <Button type="button" onClick={onRetry} className="w-full sm:w-auto">
                    <RotateCcw className="size-4" aria-hidden />
                    Retry interview
                </Button>
                <Button asChild variant="outline" className="w-full sm:w-auto">
                    <Link href="/dashboard" onClick={onClose}>
                        Dashboard
                        <ArrowRight className="size-4" aria-hidden />
                    </Link>
                </Button>
            </div>
        </div>
    );
}
