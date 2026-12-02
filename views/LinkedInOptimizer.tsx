"use client";

import { useState } from 'react';
import Link from 'next/link';
import { AlertCircle, RefreshCcw, Target, TrendingUp, Info, Linkedin } from 'lucide-react';
import LinkedInInput from '@/components/LinkedIn/LinkedInInput';
import AnalysisSection from '@/components/LinkedIn/AnalysisSection';
import type { LinkedInAnalysisSections } from '@/components/LinkedIn/AnalysisSection';
import Checklist from '@/components/LinkedIn/Checklist';
import type { ChecklistItem } from '@/components/LinkedIn/Checklist';
import { api, getUserId } from '@/api/client';
import { PageHeader } from '@/components/page-header';
import { GuestPrompt } from '@/components/guest-prompt';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { useAppUser } from '@/lib/user-context';
import type { AuthUser } from '@/lib/types';

interface LinkedInAnalysis {
    overallScore: number;
    stats: {
        keywords: number;
        actionVerbs: number;
        missingSections: number;
    };
    sections: LinkedInAnalysisSections;
}

const scoreTone = (score: number) =>
    score >= 75 ? 'text-success' : score >= 50 ? 'text-warning' : 'text-destructive';

const scoreBar = (score: number) =>
    score >= 75 ? 'bg-success' : score >= 50 ? 'bg-warning' : 'bg-destructive';

const AnalysisSkeleton = () => (
    <div className="space-y-4" aria-busy="true" aria-label="Analyzing your profile">
        <div className="grid gap-4 lg:grid-cols-3">
            <Skeleton className="h-64 rounded-lg" />
            <div className="grid gap-4 sm:grid-cols-2 lg:col-span-2">
                <Skeleton className="h-64 rounded-lg" />
                <Skeleton className="h-64 rounded-lg" />
            </div>
        </div>
        <Skeleton className="h-16 rounded-lg" />
        <Skeleton className="h-56 rounded-lg" />
    </div>
);

const LinkedInOptimizer = () => {
    const { user } = useAppUser() as { user: AuthUser | null };
    const [analysisData, setAnalysisData] = useState<LinkedInAnalysis | null>(null);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [lastFile, setLastFile] = useState<File | null>(null);
    const [checklistItems, setChecklistItems] = useState<ChecklistItem[]>([
        { id: 1, text: 'Customize your public URL', completed: false },
        { id: 2, text: 'Turn on creator mode', completed: false },
        { id: 3, text: 'Add featured links', completed: false },
        { id: 4, text: 'Add a clear profile photo', completed: false },
        { id: 5, text: 'Ask for skill endorsements', completed: false },
    ]);

    const runAnalysis = async (file: File) => {
        if (!user) {
            setError('Sign in to analyze your profile.');
            return;
        }

        setIsLoading(true);
        setError(null);

        try {
            const formData = new FormData();
            formData.append('linkedinPdf', file);
            formData.append('userId', getUserId());

            const data = await api.upload<LinkedInAnalysis>('/api/profiles/analyze-linkedin', formData);
            setAnalysisData(data);
        } catch (analysisError) {
            console.error('LinkedIn Analysis Error:', analysisError);
            setError('We could not analyze that PDF. Check that it is a LinkedIn profile export and try again.');
        } finally {
            setIsLoading(false);
        }
    };

    const handleStartAnalysis = (file: File) => {
        setLastFile(file);
        void runAnalysis(file);
    };

    const toggleChecklistItem = (id: number) => {
        setChecklistItems((items) =>
            items.map((item) => (item.id === id ? { ...item, completed: !item.completed } : item))
        );
    };

    const reset = () => {
        setAnalysisData(null);
        setError(null);
        setLastFile(null);
        setIsLoading(false);
    };

    const score = analysisData ? Math.min(100, Math.max(0, Math.round(analysisData.overallScore))) : 0;

    return (
        <div className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6">
            <PageHeader
                title="LinkedIn review"
                description="Upload your profile PDF for a section-by-section review of your headline, about, experience and skills."
                actions={
                    analysisData ? (
                        <Button type="button" variant="outline" onClick={reset}>
                            <RefreshCcw className="size-4" aria-hidden />
                            Review another profile
                        </Button>
                    ) : undefined
                }
            />

            {!user ? (
                <GuestPrompt
                    icon={Linkedin}
                    title="Sign in to review your profile"
                    description="The analysis is tied to your account so you can come back to the report."
                />
            ) : isLoading ? (
                <AnalysisSkeleton />
            ) : analysisData ? (
                <div className="space-y-4">
                    {error ? (
                        <div className="rounded-2xl border border-destructive/30 bg-destructive/5 p-4">
                            <p role="alert" className="flex items-start gap-2 text-sm text-destructive">
                                <AlertCircle className="mt-0.5 size-4 shrink-0" aria-hidden />
                                {error}
                            </p>
                        </div>
                    ) : null}

                    <div className="grid gap-4 lg:grid-cols-3">
                        <Card className="gap-0 rounded-3xl border border-border bg-card shadow-[var(--shadow-card)] p-6">
                            <h2 className="flex items-center gap-2 text-sm font-semibold text-foreground">
                                <TrendingUp className="size-4 text-primary" aria-hidden />
                                Profile strength
                            </h2>
                            <div className="mt-5 flex items-end gap-2">
                                <span className={`tabular text-6xl font-semibold leading-none tracking-tight ${scoreTone(score)}`}>
                                    {score}
                                </span>
                                <span className="pb-1.5 text-sm text-muted-foreground">/ 100</span>
                            </div>
                            <div className="mt-4 h-2 w-full overflow-hidden rounded-full bg-secondary">
                                <div className={`h-full rounded-full ${scoreBar(score)}`} style={{ width: `${score}%` }} />
                            </div>
                            <p className="mt-3 text-sm text-muted-foreground">
                                {score >= 75
                                    ? 'Strong foundation. Tighten the weaker sections below.'
                                    : score >= 50
                                    ? 'A workable profile with clear gaps to close.'
                                    : 'Several sections need attention before this reads well.'}
                            </p>
                        </Card>

                        <div className="grid gap-4 sm:grid-cols-2 lg:col-span-2">
                            <Card className="gap-0 rounded-3xl border border-border bg-card shadow-[var(--shadow-card)] p-6">
                                <h2 className="flex items-center gap-2 text-sm font-semibold text-foreground">
                                    <Target className="size-4 text-primary" aria-hidden />
                                    Quick insights
                                </h2>
                                <dl className="mt-4 space-y-3 text-sm">
                                    <div className="flex items-center justify-between gap-3">
                                        <dt className="text-muted-foreground">Keywords identified</dt>
                                        <dd className="tabular font-semibold text-foreground">{analysisData.stats.keywords}</dd>
                                    </div>
                                    <div className="flex items-center justify-between gap-3">
                                        <dt className="text-muted-foreground">Action verbs</dt>
                                        <dd className="tabular font-semibold text-foreground">{analysisData.stats.actionVerbs}</dd>
                                    </div>
                                    <div className="flex items-center justify-between gap-3">
                                        <dt className="text-muted-foreground">Sections missing</dt>
                                        <dd className={`tabular font-semibold ${
                                            analysisData.stats.missingSections > 0 ? 'text-warning' : 'text-success'
                                        }`}>
                                            {analysisData.stats.missingSections}
                                        </dd>
                                    </div>
                                </dl>
                                {analysisData.stats.missingSections > 0 ? (
                                    <div className="mt-4 flex items-start gap-2 rounded-md border border-warning/30 bg-warning/5 p-3">
                                        <AlertCircle className="mt-0.5 size-4 shrink-0 text-warning" aria-hidden />
                                        <p className="text-xs leading-relaxed text-foreground/90">
                                            Add the missing sections before rewriting copy — recruiters look for them first.
                                        </p>
                                    </div>
                                ) : null}
                            </Card>

                            <Checklist items={checklistItems} onToggle={toggleChecklistItem} />
                        </div>
                    </div>

                    <div className="grid gap-4 lg:grid-cols-4">
                        <div className="lg:col-span-3">
                            <AnalysisSection data={analysisData.sections} />
                        </div>

                        <Card className="gap-0 rounded-3xl border border-border bg-card shadow-[var(--shadow-card)] p-6 lg:col-span-1">
                            <h2 className="flex items-center gap-2 text-sm font-semibold text-foreground">
                                <Info className="size-4 text-primary" aria-hidden />
                                About this score
                            </h2>
                            <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
                                The score reflects the sections found in the PDF you uploaded. It is not a
                                recruiter ranking, and it does not predict messages or interviews.
                            </p>
                            <Button type="button" variant="outline" onClick={reset} className="mt-5 w-full">
                                <RefreshCcw className="size-4" aria-hidden />
                                Review another profile
                            </Button>
                        </Card>
                    </div>

                    <p className="flex items-center gap-2 text-xs text-muted-foreground">
                        <Badge variant="outline" className="font-normal">Note</Badge>
                        Suggestions are generated from the uploaded text. Check names and numbers before using them.
                    </p>
                </div>
            ) : (
                <div className="space-y-4">
                    {error ? (
                        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-destructive/30 bg-destructive/5 p-4">
                            <p role="alert" className="flex items-start gap-2 text-sm text-destructive">
                                <AlertCircle className="mt-0.5 size-4 shrink-0" aria-hidden />
                                {error}
                            </p>
                            {lastFile ? (
                                <Button type="button" size="sm" variant="outline" onClick={() => runAnalysis(lastFile)}>
                                    Try again
                                </Button>
                            ) : null}
                        </div>
                    ) : null}

                    <LinkedInInput onStartAnalysis={handleStartAnalysis} />
                </div>
            )}
        </div>
    );
};

export default LinkedInOptimizer;
