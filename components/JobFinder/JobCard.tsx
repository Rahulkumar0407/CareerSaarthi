"use client";

import { MapPin, Banknote, ArrowUpRight } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import type { Job } from '@/lib/types';

export interface JobPosting extends Job {
    tags: string[];
    description: string;
    salary?: string;
    savedDbId?: string | number;
}

interface JobCardProps {
    job: JobPosting;
    onClick: (job: JobPosting) => void;
}

/**
 * A single live listing. Only fields that the job directory actually returns
 * are rendered — no computed match score, no generated "why this fits" copy.
 */
const JobCard = ({ job, onClick }: JobCardProps) => {
    const applyUrl = job.job_url || job.url;

    return (
        <article className="group relative flex h-full flex-col rounded-3xl border border-border bg-card shadow-[var(--shadow-card)] p-5 transition-colors hover:border-foreground/25">
            {/* Full-card target keeps the whole surface clickable without nesting
                interactive elements inside one another. */}
            <button
                type="button"
                onClick={() => onClick(job)}
                aria-label={`View details for ${job.title}`}
                className="absolute inset-0 z-10 rounded-lg focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50"
            />

            <div className="pointer-events-none flex h-full flex-col gap-4">
                <div className="min-w-0">
                    <h3 className="text-lg font-semibold leading-snug tracking-tight text-foreground">
                        {job.title}
                    </h3>
                    <p className="mt-1 truncate text-sm text-muted-foreground">
                        {job.company || 'Company not listed'}
                    </p>
                </div>

                <dl className="grid grid-cols-1 gap-2 text-sm sm:grid-cols-2">
                    <div className="flex min-w-0 items-center gap-2 text-muted-foreground">
                        <MapPin className="size-4 shrink-0" aria-hidden />
                        <dt className="sr-only">Location</dt>
                        <dd className="truncate">{job.location || 'Location not listed'}</dd>
                    </div>
                    <div className="flex min-w-0 items-center gap-2 text-muted-foreground">
                        <Banknote className="size-4 shrink-0" aria-hidden />
                        <dt className="sr-only">Salary</dt>
                        <dd className="truncate">{job.salary || 'Not disclosed'}</dd>
                    </div>
                </dl>

                {job.tags?.length ? (
                    <div className="flex flex-wrap gap-1.5">
                        {job.tags.slice(0, 3).map((tag) => (
                            <Badge key={tag} variant="secondary" className="font-normal">
                                {tag.charAt(0).toUpperCase() + tag.slice(1)}
                            </Badge>
                        ))}
                    </div>
                ) : null}

                <div className="mt-auto flex items-center justify-between gap-3 border-t border-border pt-4">
                    <span className="text-xs font-medium text-muted-foreground">
                        View details
                    </span>

                    {applyUrl && applyUrl !== '#' ? (
                        <a
                            href={applyUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="pointer-events-auto relative z-20 inline-flex min-h-11 items-center gap-1.5 text-sm font-medium text-primary hover:underline"
                        >
                            Apply
                            <ArrowUpRight className="size-4" aria-hidden />
                        </a>
                    ) : (
                        <span className="text-xs text-muted-foreground">No application link</span>
                    )}
                </div>
            </div>
        </article>
    );
};

export default JobCard;
