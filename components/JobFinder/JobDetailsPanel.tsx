"use client";

import { X, ArrowUpRight, MapPin, Banknote, Bookmark, BookmarkCheck } from 'lucide-react';
import { Sheet, SheetContent, SheetDescription, SheetTitle } from '@/components/ui/sheet';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import type { JobPosting } from './JobCard';

interface JobDetailsPanelProps {
    job: JobPosting | null;
    isOpen: boolean;
    onClose: () => void;
    isSaved: boolean;
    onSave: () => void;
}

/**
 * Slide-over for a live listing. Shows the fields the directory returns
 * (company, location, salary, tags, description) and the real apply link.
 */
const JobDetailsPanel = ({ job, isOpen, onClose, isSaved, onSave }: JobDetailsPanelProps) => {
    const applyUrl = job?.job_url || job?.url;
    const description = job?.description
        ? job.description.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim()
        : '';

    return (
        <Sheet open={isOpen} onOpenChange={(open) => { if (!open) onClose(); }}>
            <SheetContent
                side="right"
                showCloseButton={false}
                className="flex w-full flex-col gap-0 border-l border-border bg-background p-0 sm:max-w-xl"
            >
                <SheetTitle className="sr-only">
                    {job ? `${job.title} at ${job.company}` : 'Job details'}
                </SheetTitle>
                <SheetDescription className="sr-only">
                    Location, salary, description and application link for this listing.
                </SheetDescription>

                <header className="shrink-0 border-b border-border px-6 py-5">
                    <div className="flex items-start justify-between gap-4">
                        <div className="min-w-0">
                            <p className="rule-label">Job details</p>
                            <h2 className="mt-2 text-2xl font-semibold leading-tight tracking-tight text-foreground">
                                {job?.title}
                            </h2>
                            <p className="mt-1 truncate text-sm text-muted-foreground">
                                {job?.company || 'Company not listed'}
                            </p>
                        </div>

                        <div className="flex shrink-0 items-center gap-1">
                            <Button
                                type="button"
                                variant="outline"
                                size="icon"
                                onClick={onSave}
                                aria-label={isSaved ? 'Remove from saved jobs' : 'Save job'}
                            >
                                {isSaved ? <BookmarkCheck /> : <Bookmark />}
                            </Button>
                            <Button
                                type="button"
                                variant="ghost"
                                size="icon"
                                onClick={onClose}
                                aria-label="Close job details"
                            >
                                <X />
                            </Button>
                        </div>
                    </div>
                </header>

                <div className="flex-1 space-y-6 overflow-y-auto px-6 py-6">
                    <dl className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                        <div>
                            <dt className="rule-label">Location</dt>
                            <dd className="mt-1 flex items-center gap-2 text-sm text-foreground">
                                <MapPin className="size-4 shrink-0 text-muted-foreground" aria-hidden />
                                {job?.location || 'Not listed'}
                            </dd>
                        </div>
                        <div>
                            <dt className="rule-label">Salary</dt>
                            <dd className="mt-1 flex items-center gap-2 text-sm text-foreground">
                                <Banknote className="size-4 shrink-0 text-muted-foreground" aria-hidden />
                                {job?.salary || 'Not disclosed'}
                            </dd>
                        </div>
                    </dl>

                    {job?.tags?.length ? (
                        <div>
                            <p className="rule-label">Tags</p>
                            <div className="mt-2 flex flex-wrap gap-1.5">
                                {job.tags.map((tag) => (
                                    <Badge key={tag} variant="secondary" className="font-normal">
                                        {tag}
                                    </Badge>
                                ))}
                            </div>
                        </div>
                    ) : null}

                    <section aria-labelledby="job-description-heading">
                        <h3 id="job-description-heading" className="rule-label">Job description</h3>
                        <p className="mt-3 whitespace-pre-line text-sm leading-relaxed text-foreground/90">
                            {description || 'No description was provided for this listing.'}
                        </p>
                    </section>
                </div>

                <footer className="sticky bottom-0 shrink-0 border-t border-border bg-card px-6 py-4">
                    <div className="flex gap-3">
                        <Button
                            type="button"
                            variant="outline"
                            onClick={onSave}
                            className="flex-1"
                        >
                            {isSaved ? 'Saved' : 'Save job'}
                        </Button>
                        {applyUrl && applyUrl !== '#' ? (
                            <Button asChild className="flex-1">
                                <a href={applyUrl} target="_blank" rel="noopener noreferrer">
                                    Apply
                                    <ArrowUpRight className="size-4" aria-hidden />
                                </a>
                            </Button>
                        ) : (
                            <Button type="button" disabled className="flex-1">
                                No application link
                            </Button>
                        )}
                    </div>
                </footer>
            </SheetContent>
        </Sheet>
    );
};

export default JobDetailsPanel;
