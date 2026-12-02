"use client";

import { useState, useEffect, useCallback } from 'react';
import type { ReactNode } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import type { LucideIcon } from 'lucide-react';
import { api } from '@/api/client';
import { ArrowLeft, Briefcase, TrendingUp, Award, Info } from 'lucide-react';
import { PageHeader } from '@/components/page-header';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { getCachedData, setCachedData } from '@/utils/cache';

const ROLE_ACRONYMS: Record<string, string> = {
    js: 'JS', ts: 'TS', sql: 'SQL', aws: 'AWS', api: 'API', ui: 'UI', ux: 'UX',
    qa: 'QA', hr: 'HR', ai: 'AI', ml: 'ML', devops: 'DevOps', ios: 'iOS',
    php: 'PHP', css: 'CSS', html: 'HTML',
};

function humanizeRole(value: string): string {
    return decodeURIComponent(value)
        .replace(/[-_]+/g, ' ')
        .replace(/\s+/g, ' ')
        .trim()
        .split(' ')
        .filter(Boolean)
        .map((word) => {
            const lower = word.toLowerCase();
            if (ROLE_ACRONYMS[lower]) return ROLE_ACRONYMS[lower];
            return word.charAt(0).toUpperCase() + word.slice(1);
        })
        .join(' ');
}

interface JobDetailsData {
    detailed_description: string;
    career_trajectory: string[];
    required_qualifications: string[];
    isFallback?: boolean;
}

interface InfoCardProps {
    icon: LucideIcon;
    title: string;
    children: ReactNode;
}

const buildFallbackDetails = (jobTitleDecoded: string): JobDetailsData => ({
    detailed_description: `We couldn't reach the AI service to generate a role overview for "${jobTitleDecoded}" right now. In general, this role typically involves collaborating with a team, owning specific deliverables, and growing your expertise over time. Try refreshing the page in a moment for the generated overview.`,
    career_trajectory: [
        'Individual contributor',
        'Senior individual contributor or team lead',
        'Manager or staff-level specialist',
    ],
    required_qualifications: [
        'A relevant degree or equivalent practical experience',
        'Core skills for the role',
        'Strong communication and collaboration',
    ],
    isFallback: true,
});

const InfoCard = ({ icon: Icon, title, children }: InfoCardProps) => (
    <Card className="gap-0 rounded-3xl border border-border bg-card shadow-[var(--shadow-card)] p-6">
        <CardHeader className="mb-3 p-0">
            <h2 className="flex items-center gap-2 text-lg font-semibold leading-normal text-card-foreground">
                <Icon className="size-5 text-primary" aria-hidden />
                {title}
            </h2>
        </CardHeader>
        <CardContent className="space-y-2 p-0 text-sm leading-relaxed text-foreground/90">
            {children}
        </CardContent>
    </Card>
);

export default function JobDetails() {
    const { jobTitle } = useParams<{ jobTitle: string }>();
    const [details, setDetails] = useState<JobDetailsData | null>(null);
    const [isLoading, setIsLoading] = useState(true);

    const decodedTitle = jobTitle ? humanizeRole(jobTitle) : '';

    const loadDetails = useCallback(async () => {
        if (!jobTitle) {
            setIsLoading(false);
            return;
        }

        const decoded = humanizeRole(jobTitle);
        const cacheKey = `job_details_v2_${decoded.trim().toLowerCase().replace(/\s+/g, '_')}`;

        setIsLoading(true);

        const cached = getCachedData<JobDetailsData>(cacheKey);
        if (cached) {
            setDetails(cached);
            setIsLoading(false);
            return;
        }

        try {
            const prompt = `
                Generate a role overview for a "${decoded}" in a typical job market.
                Be explicit that this is a general, generated overview rather than a specific vacancy.
                Provide:
                1. "detailed_description": typical daily tasks and responsibilities.
                2. "career_trajectory": plausible growth paths.
                3. "required_qualifications": common degrees, certifications and skills.
                Return ONLY a valid JSON object with the structure:
                {
                    "detailed_description": "string",
                    "career_trajectory": ["string"],
                    "required_qualifications": ["string"]
                }
            `;

            const data = await api.post<{
                candidates: { content: { parts: { text: string }[] } }[];
            }>('/api/ai/gemini', {
                model: 'gemini-2.5-flash',
                body: {
                    contents: [{ parts: [{ text: prompt }] }],
                    generationConfig: { responseMimeType: 'application/json' },
                },
            });

            const result = JSON.parse(data.candidates[0].content.parts[0].text) as JobDetailsData;
            setCachedData(cacheKey, result);
            setDetails(result);
        } catch (error) {
            console.error('Job details generation error:', error);
            setDetails(buildFallbackDetails(decoded));
        } finally {
            setIsLoading(false);
        }
    }, [jobTitle]);

    useEffect(() => {
        void loadDetails();
    }, [loadDetails]);

    return (
        <div className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6">
            {isLoading ? (
                <div className="space-y-8">
                    <div>
                        <Skeleton className="h-4 w-28" />
                        <Skeleton className="mt-4 h-10 w-2/3" />
                        <Skeleton className="mt-3 h-4 w-96 max-w-full" />
                    </div>
                    <Skeleton className="h-24 w-full rounded-lg" />
                    <div className="grid gap-4 md:grid-cols-2">
                        <Skeleton className="h-56 w-full rounded-lg" />
                        <Skeleton className="h-56 w-full rounded-lg" />
                    </div>
                </div>
            ) : !details ? (
                <div className="rounded-3xl border border-border bg-card shadow-[var(--shadow-card)] p-8 text-center">
                    <p className="text-sm text-muted-foreground">Could not load this role overview.</p>
                    <Link href="/job-explorer" className="mt-4 inline-flex items-center gap-2 text-sm font-medium text-primary hover:underline">
                        <ArrowLeft className="size-4" aria-hidden />
                        Back to job explorer
                    </Link>
                </div>
            ) : (
                <div className="space-y-6">
                    <PageHeader
                        title={decodedTitle}
                        description="What this role typically involves, generated from the job title. Not tailored to your profile."
                        backHref="/job-explorer"
                        backLabel="Job explorer"
                    />

                    <div className="flex flex-col gap-3 rounded-2xl border border-border bg-muted/60 p-4 sm:flex-row sm:items-center sm:justify-between">
                        <div className="flex items-start gap-3">
                            <Info className="mt-0.5 size-5 shrink-0 text-info" aria-hidden />
                            <p className="text-sm leading-relaxed text-foreground">
                                <span className="font-medium">Generated role overview</span> — not a live job posting.
                            </p>
                        </div>
                        <Button asChild variant="outline" size="sm" className="shrink-0">
                            <Link href="/job-explorer">See live listings</Link>
                        </Button>
                    </div>

                    <InfoCard icon={Briefcase} title="Typical role description">
                        <p className="max-w-3xl leading-relaxed">{details.detailed_description}</p>
                    </InfoCard>

                    <div className="grid gap-4 md:grid-cols-2">
                        <InfoCard icon={TrendingUp} title="Common career paths">
                            <ul className="list-inside list-disc space-y-1">
                                {(details.career_trajectory || []).map((path, index) => (
                                    <li key={index}>{path}</li>
                                ))}
                            </ul>
                        </InfoCard>

                        <InfoCard icon={Award} title="Common qualifications">
                            <ul className="list-inside list-disc space-y-1">
                                {(details.required_qualifications || []).map((qualification, index) => (
                                    <li key={index}>{qualification}</li>
                                ))}
                            </ul>
                        </InfoCard>
                    </div>

                    {details.isFallback ? (
                        <p className="flex items-center gap-2 text-xs text-muted-foreground">
                            <Info className="size-3" aria-hidden />
                            Showing a generic fallback because the overview could not be generated.
                        </p>
                    ) : null}
                </div>
            )}
        </div>
    );
}
