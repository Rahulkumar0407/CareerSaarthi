"use client";

import { useState, useEffect } from 'react';
import type { FormEvent } from 'react';
import Link from 'next/link';
import { Search, Briefcase, AlertCircle, Bookmark, Compass } from 'lucide-react';
import { api, getToken, getUserId } from '@/api/client';
import { toast } from 'react-hot-toast';
import JobCard from '@/components/JobFinder/JobCard';
import type { JobPosting } from '@/components/JobFinder/JobCard';
import JobDetailsPanel from '@/components/JobFinder/JobDetailsPanel';
import { PageHeader } from '@/components/page-header';
import { GuestPrompt } from '@/components/guest-prompt';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Skeleton } from '@/components/ui/skeleton';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import { useAppUser } from '@/lib/user-context';
import type { AuthUser, Profile } from '@/lib/types';

interface ExplorerProfile extends Profile {
    current_role?: string;
}

interface RawJob extends Partial<JobPosting> {
    title: string;
    tags?: string[];
    [key: string]: unknown;
}

interface SavedJobRecord {
    id: string | number;
    job_id: string | number;
    title: string;
    company?: string;
    location?: string;
    url?: string;
    job_url?: string;
    description?: string;
}

const COUNTRY_OPTIONS = [
    { value: 'in', label: 'India' },
    { value: 'us', label: 'United States' },
    { value: 'gb', label: 'United Kingdom' },
    { value: 'ca', label: 'Canada' },
    { value: 'au', label: 'Australia' },
    { value: 'de', label: 'Germany' },
];

const JobCardSkeleton = () => (
    <div className="rounded-3xl border border-border bg-card shadow-[var(--shadow-card)] p-5">
        <Skeleton className="h-5 w-3/4" />
        <Skeleton className="mt-3 h-4 w-1/2" />
        <div className="mt-5 grid grid-cols-2 gap-2">
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-full" />
        </div>
        <div className="mt-5 flex gap-2">
            <Skeleton className="h-5 w-16" />
            <Skeleton className="h-5 w-20" />
        </div>
    </div>
);

const JobExplorer = () => {
    const { profile, user } = useAppUser() as {
        profile: ExplorerProfile | null;
        user: AuthUser | null;
    };
    const [query, setQuery] = useState('');
    const [location, setLocation] = useState('');
    const [country, setCountry] = useState('in');
    const [activeTab, setActiveTab] = useState('discover');
    const [jobs, setJobs] = useState<JobPosting[]>([]);
    const [savedJobs, setSavedJobs] = useState<JobPosting[]>([]);
    const [selectedJob, setSelectedJob] = useState<JobPosting | null>(null);
    const [isSearching, setIsSearching] = useState(true);
    const [error, setError] = useState<string | null>(null);

    // Map a job directory record onto the fields the UI actually renders.
    const formatRawJob = (job: RawJob): JobPosting => {
        const unifiedUrl = job.job_url || job.url || '';

        return {
            id: job.id ?? `${job.title}-${job.company ?? ''}`,
            title: job.title,
            company: job.company ?? '',
            location: job.location ?? '',
            description: job.description ?? '',
            url: unifiedUrl,
            job_url: unifiedUrl,
            salary: job.salary || undefined,
            tags: job.tags?.length ? job.tags : [],
            savedDbId: job.savedDbId,
        };
    };

    const fetchJobs = async (searchQuery = query, searchLoc = location, searchCountry = country) => {
        setIsSearching(true);
        setError(null);
        try {
            const data = await api.get<RawJob[]>(
                `/api/jobs/search?q=${searchQuery}&location=${searchLoc}&country=${searchCountry}`
            );
            setJobs(data.map(formatRawJob));
        } catch (err) {
            console.error('[JobExplorer] job search failed:', err);
            setError('Job directory unavailable. Try again.');
            setJobs([]);
        } finally {
            setIsSearching(false);
        }
    };

    const fetchSavedJobs = async () => {
        const userId = getUserId();
        try {
            const data = await api.get<SavedJobRecord[]>(`/api/jobs/saved?userId=${userId}`);
            setSavedJobs(
                data.map((saved) =>
                    formatRawJob({
                        id: saved.job_id,
                        title: saved.title,
                        company: saved.company,
                        location: saved.location,
                        url: saved.url,
                        job_url: saved.job_url || saved.url,
                        description: saved.description,
                        savedDbId: saved.id,
                    })
                )
            );
        } catch (err) {
            console.error('[JobExplorer] failed to fetch saved jobs:', err);
        }
    };

    const handleSearch = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        fetchJobs(query, location, country);
    };

    const handleClearFilters = () => {
        setQuery('');
        setLocation('');
        fetchJobs('', '', country);
    };

    const handleToggleSaveJob = async (job: JobPosting) => {
        if (!user || !getToken() || getUserId() === 'demo_user') {
            toast.error('Sign in to save jobs.');
            return;
        }

        const savedItem = savedJobs.find((saved) => saved.id.toString() === job.id.toString());

        try {
            if (savedItem) {
                const savedDbId = savedItem.savedDbId;
                if (savedDbId) {
                    await api.delete(`/api/jobs/saved/${savedDbId}`);
                    toast.success('Job removed from saved.');
                    setSavedJobs((prev) => prev.filter((saved) => saved.id.toString() !== job.id.toString()));
                } else {
                    await fetchSavedJobs();
                }
            } else {
                await api.post('/api/jobs/save', { userId: getUserId(), job });
                toast.success('Job saved.');
                fetchSavedJobs();
            }
        } catch (err) {
            console.error('[JobExplorer] failed to update saved job:', err);
            toast.error('Could not update your saved jobs.');
        }
    };

    useEffect(() => {
        if (!user || !getToken() || getUserId() === 'demo_user') return;
        fetchSavedJobs();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [user]);

    // Refresh listings whenever the market changes.
    useEffect(() => {
        if (activeTab !== 'discover') return;
        fetchJobs(query, location, country);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [country]);

    // Pre-fill the search from the shared profile once it loads.
    useEffect(() => {
        if (!profile || query) return;
        const defaultQuery = profile.current_role || profile.skills?.[0] || '';
        if (!defaultQuery) return;
        const defaultLocation = profile.location || location;
        setQuery(defaultQuery);
        if (defaultLocation) setLocation(defaultLocation);
        fetchJobs(defaultQuery, defaultLocation, country);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [profile]);

    const displayJobs = activeTab === 'discover' ? jobs : savedJobs;

    return (
        <div className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6">
            <PageHeader
                title="Job explorer"
                description="Search live listings by role, market and location, then keep the ones worth a second look."
            />

            <Tabs value={activeTab} onValueChange={setActiveTab} className="mb-6">
                <TabsList
                    variant="line"
                    className="h-auto w-full justify-start gap-6 rounded-none border-b border-border p-0"
                >
                    <TabsTrigger
                        value="discover"
                        className="h-auto flex-none rounded-none px-0 pb-3 text-sm font-medium text-muted-foreground data-[state=active]:text-foreground"
                    >
                        Discover jobs
                    </TabsTrigger>
                    <TabsTrigger
                        value="saved"
                        className="h-auto flex-none rounded-none px-0 pb-3 text-sm font-medium text-muted-foreground data-[state=active]:text-foreground"
                    >
                        Saved ({savedJobs.length})
                    </TabsTrigger>
                </TabsList>
            </Tabs>

            {activeTab === 'discover' ? (
                <form onSubmit={handleSearch} className="mb-8">
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-[2fr_1fr_1fr_auto] lg:items-end">
                        <div>
                            <Label htmlFor="job-search-query" className="rule-label">Keywords</Label>
                            <div className="relative mt-2">
                                <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden />
                                <Input
                                    id="job-search-query"
                                    type="text"
                                    value={query}
                                    onChange={(event) => setQuery(event.target.value)}
                                    placeholder="Role, skill or stack"
                                    className="h-11 pl-9 sm:h-10"
                                />
                            </div>
                        </div>

                        <div>
                            <Label htmlFor="job-search-location" className="rule-label">City or region</Label>
                            <Input
                                id="job-search-location"
                                type="text"
                                value={location}
                                onChange={(event) => setLocation(event.target.value)}
                                placeholder="Bengaluru, London…"
                                className="mt-2 h-11 sm:h-10"
                            />
                        </div>

                        <div>
                            <Label htmlFor="job-search-country" className="rule-label">Market</Label>
                            <Select value={country} onValueChange={setCountry}>
                                <SelectTrigger id="job-search-country" className="mt-2 h-11 w-full sm:h-10">
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                    {COUNTRY_OPTIONS.map((option) => (
                                        <SelectItem key={option.value} value={option.value}>
                                            {option.label}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </div>

                        <Button type="submit" className="h-11 sm:h-10">
                            <Search className="size-4" aria-hidden />
                            Search
                        </Button>
                    </div>
                </form>
            ) : null}

            {activeTab === 'saved' && !user ? (
                <GuestPrompt
                    icon={Bookmark}
                    title="Sign in to save jobs"
                    description="Saved listings follow your account, so you can come back to them later."
                />
            ) : isSearching && activeTab === 'discover' ? (
                <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
                    {Array.from({ length: 6 }).map((_, index) => (
                        <JobCardSkeleton key={index} />
                    ))}
                </div>
            ) : error && activeTab === 'discover' ? (
                <div className="rounded-3xl border border-border bg-card shadow-[var(--shadow-card)] p-8 text-center">
                    <AlertCircle className="mx-auto size-8 text-destructive" aria-hidden />
                    <h2 className="mt-4 text-lg font-semibold text-foreground">Job directory unavailable. Try again.</h2>
                    <p className="mx-auto mt-2 max-w-sm text-sm text-muted-foreground">
                        Listings could not be loaded right now. This is usually temporary.
                    </p>
                    <Button type="button" className="mt-6" onClick={() => fetchJobs(query, location, country)}>
                        Try again
                    </Button>
                </div>
            ) : displayJobs.length === 0 ? (
                <div className="rounded-3xl border border-border bg-card shadow-[var(--shadow-card)] p-8 text-center">
                    {activeTab === 'saved' ? (
                        <>
                            <Bookmark className="mx-auto size-8 text-muted-foreground" aria-hidden />
                            <h2 className="mt-4 text-lg font-semibold text-foreground">No saved jobs yet</h2>
                            <p className="mx-auto mt-2 max-w-sm text-sm text-muted-foreground">
                                Save a listing while you browse and it will show up here.
                            </p>
                            <Button type="button" variant="outline" className="mt-6" onClick={() => setActiveTab('discover')}>
                                <Compass className="size-4" aria-hidden />
                                Browse jobs
                            </Button>
                        </>
                    ) : (
                        <>
                            <Briefcase className="mx-auto size-8 text-muted-foreground" aria-hidden />
                            <h2 className="mt-4 text-lg font-semibold text-foreground">No jobs match these filters</h2>
                            <p className="mx-auto mt-2 max-w-sm text-sm text-muted-foreground">
                                Try a broader keyword, a different market, or clear the filters.
                            </p>
                            <Button type="button" variant="outline" className="mt-6" onClick={handleClearFilters}>
                                Clear filters
                            </Button>
                        </>
                    )}
                </div>
            ) : (
                <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
                    {displayJobs.map((job, index) => (
                        <JobCard key={`${job.id}-${index}`} job={job} onClick={setSelectedJob} />
                    ))}
                </div>
            )}

            <JobDetailsPanel
                job={selectedJob}
                isOpen={!!selectedJob}
                onClose={() => setSelectedJob(null)}
                isSaved={selectedJob ? savedJobs.some((saved) => saved.id.toString() === selectedJob.id.toString()) : false}
                onSave={() => selectedJob && handleToggleSaveJob(selectedJob)}
            />
        </div>
    );
};

export default JobExplorer;
