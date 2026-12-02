"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { TrendingUp, ArrowRight, RefreshCw } from "lucide-react";
import { api } from "@/api/client";
import { getCachedData, setCachedData } from "@/utils/cache";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import type { Profile } from "@/lib/types";

interface TrendingJob {
  title: string;
  field: string;
  type: string;
}

const defaultTrendingJobs: TrendingJob[] = [
  { title: "Data Scientist", field: "Data & AI", type: "tech" },
  { title: "AI/ML Engineer", field: "Data & AI", type: "tech" },
  { title: "Full Stack Developer", field: "Development", type: "tech" },
  { title: "Cybersecurity Analyst", field: "Security", type: "tech" },
  { title: "Cloud Architect", field: "Infrastructure", type: "tech" },
  { title: "Digital Marketing Manager", field: "Marketing", type: "business" },
  { title: "Product Manager", field: "Management", type: "business" },
];

interface GeminiResponse {
  candidates: Array<{
    content: {
      parts: Array<{ text: string }>;
    };
  }>;
}

interface JobCardProps {
  title: string;
  field: string;
}

const JobCard = ({ title, field }: JobCardProps) => {
  const encodedTitle = encodeURIComponent(title);

  return (
    <Link href={`/job-details/${encodedTitle}`} className="group block">
      <Card className="gap-0 rounded-lg border border-border bg-card p-4 shadow-none transition-colors hover:border-foreground/25">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-[11px] font-medium uppercase tracking-[0.14em] text-muted-foreground">
              {field}
            </p>
            <h4 className="mt-1.5 text-sm font-semibold text-foreground">
              {title}
            </h4>
          </div>
          <ArrowRight className="mt-0.5 size-4 shrink-0 -rotate-45 text-muted-foreground opacity-0 transition-all group-hover:rotate-0 group-hover:opacity-100" />
        </div>
      </Card>
    </Link>
  );
};

interface TrendingJobsProps {
  profile?: Profile | null;
}

export default function TrendingJobs({ profile }: TrendingJobsProps) {
  const [jobs, setJobs] = useState<TrendingJob[]>(defaultTrendingJobs);
  const [isLoading, setIsLoading] = useState(true);
  const [isPersonalised, setIsPersonalised] = useState(false);
  const [loadError, setLoadError] = useState(false);
  const [reloadKey, setReloadKey] = useState(0);

  const skills = profile?.skills ?? [];

  useEffect(() => {
    let cancelled = false;

    if (skills.length === 0) {
       
      setJobs(defaultTrendingJobs);
      setIsPersonalised(false);
      setLoadError(false);
      setIsLoading(false);
       
      return;
    }

    const getPersonalizedJobs = async () => {
      setIsLoading(true);
      setLoadError(false);

      const cacheKey = `trending_jobs_${[...skills].sort().join(",").toLowerCase()}`;
      const cached = getCachedData<TrendingJob[]>(cacheKey);
      if (cached) {
        if (!cancelled) {
          setJobs(cached);
          setIsPersonalised(true);
          setIsLoading(false);
        }
        return;
      }

      try {
        const prompt = `
                Based on the user's skills: [${skills.join(", ")}], generate a list of 7 job roles that are a good match for the Indian job market.
                For each job, provide a "title", a general "field", and a "type" ('tech' or 'business').
                Return ONLY a valid JSON object with the structure: { "jobs": [ { "title": "string", "field": "string", "type": "string" } ] }`;

        const data = await api.post<GeminiResponse>("/api/ai/gemini", {
          model: "gemini-2.5-flash",
          body: {
            contents: [{ parts: [{ text: prompt }] }],
            generationConfig: { responseMimeType: "application/json" },
          },
        });
        const result = JSON.parse(data.candidates[0].content.parts[0].text) as {
          jobs?: TrendingJob[];
        };

        if (result.jobs && result.jobs.length > 0) {
          setCachedData(cacheKey, result.jobs);
          if (!cancelled) {
            setJobs(result.jobs);
            setIsPersonalised(true);
          }
        } else if (!cancelled) {
          setJobs(defaultTrendingJobs);
          setIsPersonalised(false);
        }
      } catch (error) {
        console.error("Error fetching personalized jobs:", error);
        if (!cancelled) {
          setJobs(defaultTrendingJobs);
          setIsPersonalised(false);
          setLoadError(true);
        }
      } finally {
        if (!cancelled) setIsLoading(false);
      }
    };

    getPersonalizedJobs();

    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [profile, reloadKey]);

  return (
    <section className="space-y-4">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="flex items-center gap-2 text-xl font-semibold tracking-tight text-foreground">
            <TrendingUp className="size-5 text-primary" />
            {isPersonalised ? "Roles matched to your skills" : "Explore Career Paths"}
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            {isPersonalised
              ? "AI suggestions based on your profile, not live job listings."
              : "Starting points worth researching, not live job listings."}
          </p>
        </div>
        <Button asChild variant="ghost" size="sm">
          <Link href="/job-explorer">
            Browse live jobs
            <ArrowRight className="size-3.5" />
          </Link>
        </Button>
      </div>

      {loadError ? (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-md border border-border bg-card px-4 py-3">
          <p className="text-sm text-muted-foreground">
            Couldn&apos;t personalise these suggestions. Showing general roles
            instead.
          </p>
          <Button
            variant="outline"
            size="sm"
            onClick={() => setReloadKey((key) => key + 1)}
          >
            <RefreshCw className="size-3.5" />
            Retry
          </Button>
        </div>
      ) : null}

      {isLoading ? (
        <div
          className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3"
          aria-busy="true"
          aria-label="Loading role suggestions"
        >
          {Array.from({ length: 6 }).map((_, index) => (
            <Card
              key={index}
              className="gap-0 rounded-lg border border-border bg-card p-4 shadow-none"
            >
              <Skeleton className="h-3 w-16" />
              <Skeleton className="mt-2.5 h-4 w-32" />
            </Card>
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {jobs.map((job) => (
            <JobCard key={job.title} {...job} />
          ))}
          <Link
            href="/job-explorer"
            className="flex min-h-24 items-center justify-center rounded-lg border border-dashed border-border p-4 text-center text-sm text-muted-foreground transition-colors hover:border-foreground/25 hover:text-foreground"
          >
            Browse live listings in Job Explorer
          </Link>
        </div>
      )}
    </section>
  );
}
