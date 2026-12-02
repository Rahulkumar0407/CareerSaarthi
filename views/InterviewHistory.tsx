"use client";

import { useState, useEffect } from 'react';
import Link from 'next/link';
import type { LucideIcon } from 'lucide-react';
import { getToken, getUserId } from '@/api/client';
import interviewService from '@/services/ai/interviewService';
import {
    Calendar, Clock, Target, AlertTriangle, CheckCircle, Brain, Users, Zap,
    BarChart3, Mic, ArrowRight,
} from 'lucide-react';
import { PageHeader } from '@/components/page-header';
import { GuestPrompt } from '@/components/guest-prompt';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { useAppUser } from '@/lib/user-context';
import type { AuthUser, InterviewSession } from '@/lib/types';

interface WeakPoint {
    topic: string;
    count: number;
    lastSeen: string | undefined;
    improving: boolean;
}

const typeIcons: Record<string, LucideIcon> = {
    hr: Users,
    dsa: Brain,
    coding: Zap,
    'system-design': Target,
};

const FILTERS = [
    { value: 'all', label: 'All sessions' },
    { value: 'hr', label: 'HR' },
    { value: 'dsa', label: 'DSA' },
    { value: 'system-design', label: 'System design' },
];

const formatDate = (value?: string) => {
    if (!value) return '—';
    const date = new Date(value);
    return Number.isNaN(date.getTime()) ? '—' : date.toLocaleDateString();
};

const scoreTone = (score: number) =>
    score >= 80 ? 'text-success' : score >= 60 ? 'text-warning' : 'text-destructive';

export default function InterviewHistory() {
    const { user } = useAppUser() as { user: AuthUser | null };
    const [interviews, setInterviews] = useState<InterviewSession[]>([]);
    const [loading, setLoading] = useState(true);
    const [selectedInterview, setSelectedInterview] = useState<string | null>(null);
    const [weakPoints, setWeakPoints] = useState<WeakPoint[]>([]);
    const [filter, setFilter] = useState('all');
    const [error, setError] = useState<string | null>(null);

    const calculateWeakPoints = (interviewsData: InterviewSession[]) => {
        const weakPointMap: Record<string, WeakPoint> = {};

        interviewsData.forEach((interview) => {
            if (interview.weakPoints && Array.isArray(interview.weakPoints)) {
                interview.weakPoints.forEach((weakPoint) => {
                    const key = weakPoint.trim();
                    if (!key) return;
                    if (!weakPointMap[key]) {
                        weakPointMap[key] = {
                            topic: key,
                            count: 0,
                            lastSeen: interview.completedAt || interview.createdAt,
                            improving: false,
                        };
                    }
                    weakPointMap[key].count++;
                    const seen = new Date(interview.completedAt || interview.createdAt || 0);
                    const last = new Date(weakPointMap[key].lastSeen || 0);
                    if (seen > last) {
                        weakPointMap[key].lastSeen = interview.completedAt || interview.createdAt;
                    }
                });
            }

            if (interview.strengths && Array.isArray(interview.strengths)) {
                interview.strengths.forEach((strength) => {
                    const key = strength.trim();
                    if (weakPointMap[key]) weakPointMap[key].improving = true;
                });
            }
        });

        setWeakPoints(Object.values(weakPointMap).sort((a, b) => b.count - a.count));
    };

    const fetchData = async () => {
        setLoading(true);
        setError(null);

        // Guests have no real user id. Skip the Supabase queries instead of
        // sending the `demo_user` fallback, which is not a valid uuid.
        if (!getToken() || getUserId() === 'demo_user') {
            setInterviews([]);
            setWeakPoints([]);
            setLoading(false);
            return;
        }

        try {
            const [historyRes] = await Promise.all([
                interviewService.getHistory({ limit: 50 }),
                // Supporting data only — a failure here should not hide history.
                interviewService.getPatternAnalysis().catch(() => null),
            ]);

            const fetchedInterviews = (historyRes as { interviews?: InterviewSession[] })?.interviews || [];
            setInterviews(fetchedInterviews);
            calculateWeakPoints(fetchedInterviews);
        } catch (fetchError) {
            console.error('Failed to fetch interview data:', fetchError);
            setError('Could not load your interview history. Try again.');
            setInterviews([]);
            setWeakPoints([]);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchData();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    const filteredInterviews =
        filter === 'all'
            ? interviews
            : interviews.filter((interview) => interview.interviewType === filter);

    const averageScore = interviews.length
        ? Math.round(interviews.reduce((total, interview) => total + (interview.overallScore || 0), 0) / interviews.length)
        : 0;

    return (
        <div className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6">
            <PageHeader
                title="Interview history"
                description="Every session, score and recurring growth area in one place."
                backHref="/interview-prep"
                backLabel="Interview practice"
                actions={
                    <Button asChild>
                        <Link href="/interview-prep">
                            <Mic className="size-4" aria-hidden />
                            Start an interview
                        </Link>
                    </Button>
                }
            />

            {loading ? (
                <div className="grid gap-6 lg:grid-cols-3">
                    <div className="space-y-4">
                        <Skeleton className="h-36 rounded-lg" />
                        <Skeleton className="h-64 rounded-lg" />
                    </div>
                    <div className="space-y-3 lg:col-span-2">
                        <Skeleton className="h-9 w-72 max-w-full rounded-md" />
                        <Skeleton className="h-24 rounded-lg" />
                        <Skeleton className="h-24 rounded-lg" />
                        <Skeleton className="h-24 rounded-lg" />
                    </div>
                </div>
            ) : !user ? (
                <GuestPrompt
                    icon={Mic}
                    title="Sign in to see your history"
                    description="Completed interviews are saved to your account so you can track progress over time."
                />
            ) : error ? (
                <Card className="gap-0 rounded-3xl border border-border bg-card shadow-[var(--shadow-card)] p-8 text-center">
                    <AlertTriangle className="mx-auto size-8 text-destructive" aria-hidden />
                    <h2 className="mt-4 text-lg font-semibold text-foreground">{error}</h2>
                    <Button type="button" variant="outline" className="mt-6 self-center" onClick={fetchData}>
                        Try again
                    </Button>
                </Card>
            ) : interviews.length === 0 ? (
                <Card className="gap-0 rounded-3xl border border-border bg-card shadow-[var(--shadow-card)] p-8 text-center">
                    <Mic className="mx-auto size-8 text-muted-foreground" aria-hidden />
                    <h2 className="mt-4 text-lg font-semibold text-foreground">No interviews yet</h2>
                    <p className="mx-auto mt-2 max-w-sm text-sm text-muted-foreground">
                        Your first session will show up here with its score and the areas to work on next.
                    </p>
                    <Button asChild className="mt-6 self-center">
                        <Link href="/interview-prep">
                            Start an interview
                            <ArrowRight className="size-4" aria-hidden />
                        </Link>
                    </Button>
                </Card>
            ) : (
                <div className="grid gap-6 lg:grid-cols-3">
                    <div className="space-y-4">
                        <Card className="gap-0 rounded-3xl border border-border bg-card shadow-[var(--shadow-card)] p-6">
                            <h2 className="flex items-center gap-2 text-sm font-semibold text-foreground">
                                <BarChart3 className="size-4 text-primary" aria-hidden />
                                Performance
                            </h2>
                            <dl className="mt-5 space-y-4 text-sm">
                                <div className="flex items-center justify-between">
                                    <dt className="text-muted-foreground">Total attempts</dt>
                                    <dd className="tabular text-lg font-semibold text-foreground">{interviews.length}</dd>
                                </div>
                                <div className="flex items-center justify-between">
                                    <dt className="text-muted-foreground">Average score</dt>
                                    <dd className={`tabular text-lg font-semibold ${scoreTone(averageScore)}`}>
                                        {averageScore}%
                                    </dd>
                                </div>
                            </dl>
                        </Card>

                        <Card className="gap-0 rounded-3xl border border-border bg-card shadow-[var(--shadow-card)] p-6">
                            <h2 className="flex items-center gap-2 text-sm font-semibold text-foreground">
                                <AlertTriangle className="size-4 text-warning" aria-hidden />
                                Growth areas
                            </h2>
                            {weakPoints.length === 0 ? (
                                <div className="mt-5 flex items-start gap-2 text-sm text-muted-foreground">
                                    <CheckCircle className="mt-0.5 size-4 shrink-0 text-success" aria-hidden />
                                    No recurring weak points yet. Finish a session to surface patterns.
                                </div>
                            ) : (
                                <ul className="mt-5 space-y-2">
                                    {weakPoints.slice(0, 6).map((weakPoint) => (
                                        <li
                                            key={weakPoint.topic}
                                            className="flex items-start justify-between gap-3 rounded-md border border-border p-3"
                                        >
                                            <div>
                                                <p className="text-sm font-medium text-foreground">{weakPoint.topic}</p>
                                                <p className="mt-1 text-xs text-muted-foreground">
                                                    Seen in {weakPoint.count} {weakPoint.count === 1 ? 'session' : 'sessions'}
                                                </p>
                                            </div>
                                            {weakPoint.improving ? (
                                                <Badge variant="outline" className="shrink-0 border-success/40 text-success">
                                                    Improving
                                                </Badge>
                                            ) : null}
                                        </li>
                                    ))}
                                </ul>
                            )}
                        </Card>
                    </div>

                    <div className="space-y-4 lg:col-span-2">
                        <div className="flex flex-wrap items-center gap-2">
                            {FILTERS.map((option) => (
                                <Button
                                    key={option.value}
                                    type="button"
                                    size="sm"
                                    variant={filter === option.value ? 'default' : 'outline'}
                                    onClick={() => setFilter(option.value)}
                                >
                                    {option.label}
                                </Button>
                            ))}
                        </div>

                        {filteredInterviews.length === 0 ? (
                            <Card className="gap-0 rounded-3xl border border-border bg-card shadow-[var(--shadow-card)] p-8 text-center">
                                <Brain className="mx-auto size-8 text-muted-foreground" aria-hidden />
                                <p className="mt-3 text-sm text-muted-foreground">
                                    No sessions in this category.
                                </p>
                            </Card>
                        ) : (
                            <div className="space-y-3">
                                {filteredInterviews.map((interview, index) => {
                                    const key = interview._id || interview.id || String(index);
                                    const Icon = typeIcons[interview.interviewType || ''] || Brain;
                                    const score = interview.overallScore || 0;
                                    const isOpen = selectedInterview === key;

                                    return (
                                        <Card
                                            key={key}
                                            className="gap-0 overflow-hidden rounded-3xl border border-border bg-card shadow-[var(--shadow-card)] p-0"
                                        >
                                            <button
                                                type="button"
                                                onClick={() => setSelectedInterview(isOpen ? null : key)}
                                                aria-expanded={isOpen}
                                                className="flex w-full items-center justify-between gap-4 p-5 text-left transition-colors hover:bg-muted/50 focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50"
                                            >
                                                <div className="flex min-w-0 items-center gap-4">
                                                    <span className="flex size-10 shrink-0 items-center justify-center rounded-md bg-secondary">
                                                        <Icon className="size-5 text-muted-foreground" aria-hidden />
                                                    </span>
                                                    <span className="min-w-0">
                                                        <span className="block truncate font-medium text-foreground">
                                                            {(interview.interviewType || 'Interview')
                                                                .replace('-', ' ')
                                                                .replace(/\b\w/g, (letter) => letter.toUpperCase())}
                                                            {interview.customRole ? (
                                                                <span className="ml-2 text-sm font-normal text-muted-foreground">
                                                                    {interview.customRole}
                                                                </span>
                                                            ) : null}
                                                        </span>
                                                        <span className="mt-1 flex flex-wrap items-center gap-3 text-xs text-muted-foreground">
                                                            <span className="inline-flex items-center gap-1">
                                                                <Calendar className="size-3" aria-hidden />
                                                                {formatDate(interview.completedAt || interview.createdAt)}
                                                            </span>
                                                            <span className="inline-flex items-center gap-1">
                                                                <Clock className="size-3" aria-hidden />
                                                                {Math.round((interview.timeTaken || 0) / 60)} min
                                                            </span>
                                                        </span>
                                                    </span>
                                                </div>
                                                <span className="shrink-0 text-right">
                                                    <span className={`tabular block text-2xl font-semibold ${scoreTone(score)}`}>
                                                        {score}%
                                                    </span>
                                                    <span className="text-xs text-muted-foreground">Score</span>
                                                </span>
                                            </button>

                                            {isOpen ? (
                                                <div className="grid gap-6 border-t border-border p-5 md:grid-cols-2">
                                                    <div>
                                                        <h3 className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.14em] text-success">
                                                            <CheckCircle className="size-4" aria-hidden />
                                                            Strengths
                                                        </h3>
                                                        <ul className="mt-3 space-y-2">
                                                            {(interview.strengths || []).slice(0, 3).map((strength, strengthIndex) => (
                                                                <li key={strengthIndex} className="rounded-md border border-border p-3 text-sm text-foreground/90">
                                                                    {strength}
                                                                </li>
                                                            ))}
                                                            {!interview.strengths?.length ? (
                                                                <li className="text-sm text-muted-foreground">None recorded.</li>
                                                            ) : null}
                                                        </ul>
                                                    </div>
                                                    <div>
                                                        <h3 className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.14em] text-warning">
                                                            <Target className="size-4" aria-hidden />
                                                            For improvement
                                                        </h3>
                                                        <ul className="mt-3 space-y-2">
                                                            {(interview.weakPoints || []).slice(0, 3).map((weakPoint, weakIndex) => (
                                                                <li key={weakIndex} className="rounded-md border border-border p-3 text-sm text-foreground/90">
                                                                    {weakPoint}
                                                                </li>
                                                            ))}
                                                            {!interview.weakPoints?.length ? (
                                                                <li className="text-sm text-muted-foreground">None recorded.</li>
                                                            ) : null}
                                                        </ul>
                                                    </div>
                                                </div>
                                            ) : null}
                                        </Card>
                                    );
                                })}
                            </div>
                        )}
                    </div>
                </div>
            )}
        </div>
    );
}
