"use client";

import React, { useState, useEffect, Suspense, lazy } from "react";
import Link from "next/link";
import { api } from "@/api/client";
import {
  Sparkles,
  Target,
  X,
  FileText,
  Map,
  Brain,
  ArrowRight,
  Activity,
  History,
  RefreshCw,
} from "lucide-react";
import StatCard from "@/components/ui/StatCard";
import ActionCard from "@/components/ui/ActionCard";
import SkillGapWidget from "@/components/ui/SkillGapWidget";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { useAppUser } from "@/lib/user-context";
import type {
  AuthUser,
  CareerRoadmap,
  InterviewSession,
  Profile,
  Resume,
} from "@/lib/types";

const TrendingJobs = lazy(() => import("@/components/ui/TrendingJobs"));

// --- Icon Map for Safe Caching ---
const iconMap = {
  FileText: FileText,
  Map: Map,
  Brain: Brain,
};

interface DashboardStats {
  resumes: number;
  roadmaps: number;
  interviews: number;
}

interface ActivityItem {
  type: string;
  title: string;
  date: string;
  link: string;
  icon: keyof typeof iconMap;
}

interface CountResponse {
  count?: number;
}

interface GeminiResponse {
  candidates: Array<{
    content: {
      parts: Array<{ text: string }>;
    };
  }>;
}

type RecentInterview = InterviewSession & { job_title?: string };

const quickActions = [
  {
    title: "Résumé tools",
    icon: "FileText" as const,
    description: "Build a draft and check it against a job description.",
    link: "/resume-builder",
  },
  {
    title: "Career explorer",
    icon: "Map" as const,
    description: "Map a route from where you are to the role you want.",
    link: "/career-explorer",
  },
  {
    title: "Interview prep",
    icon: "Brain" as const,
    description: "Practice with voice or code and review the feedback.",
    link: "/interview-prep",
  },
];

export default function Dashboard() {
  const { user, profile } = useAppUser() as {
    user: AuthUser | null;
    profile: Profile | null;
  };
  const [dataLoading, setDataLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);

  const [latestRoadmap, setLatestRoadmap] = useState<CareerRoadmap | null>(null);
  const [stats, setStats] = useState<DashboardStats>({
    resumes: 0,
    roadmaps: 0,
    interviews: 0,
  });
  const [showProfileReminder, setShowProfileReminder] = useState(false);
  const [aiSuggestion, setAiSuggestion] = useState<string | null>(null);
  const [recentActivity, setRecentActivity] = useState<ActivityItem[]>([]);

  const isGuest = !user;

  useEffect(() => {
    let cancelled = false;

    const loadData = async () => {
      if (!user) {
        setDataLoading(false);
        return;
      }

      setDataLoading(true);
      setLoadError(null);
      setAiSuggestion(null);

      try {
        const userId = user.id;
        const [
          resumeCountRes,
          roadmapCountRes,
          interviewsCountRes,
          recentRoadmaps,
          recentResumes,
          recentInterviews,
        ] = await Promise.all([
          api.get<CountResponse>(`/api/resumes/count?userId=${userId}`),
          api.get<CountResponse>(`/api/roadmaps/count?userId=${userId}`),
          api.get<CountResponse>(`/api/interviews/count?userId=${userId}`),
          api.get<CareerRoadmap[]>(`/api/roadmaps/recent?userId=${userId}&limit=1`),
          api.get<Resume[]>(`/api/resumes/recent?userId=${userId}&limit=3`),
          api.get<RecentInterview[]>(
            `/api/interviews/recent?userId=${userId}&limit=3`,
          ),
        ]);

        if (cancelled) return;

        setShowProfileReminder(!profile?.full_name);

        const newLatestRoadmap = recentRoadmaps[0] || null;
        setLatestRoadmap(newLatestRoadmap);

        setStats({
          resumes: resumeCountRes.count || 0,
          roadmaps: roadmapCountRes.count || 0,
          interviews: interviewsCountRes.count || 0,
        });

        const activities: ActivityItem[] = [];
        if (recentResumes) {
          activities.push(
            ...recentResumes.map<ActivityItem>((item) => ({
              type: "Résumé created",
              title: item.title || "Untitled résumé",
              date: item.createdAt || "",
              link: "/resume-builder",
              icon: "FileText",
            })),
          );
        }
        if (recentRoadmaps) {
          activities.push(
            ...recentRoadmaps.map<ActivityItem>((item) => ({
              type: "Roadmap generated",
              title: (item.title as string) || item.career_goal || "Career roadmap",
              date: item.createdAt || "",
              link: "/career-explorer",
              icon: "Map",
            })),
          );
        }
        if (recentInterviews) {
          activities.push(
            ...recentInterviews.map<ActivityItem>((item) => ({
              type: "Interview practiced",
              title: item.job_title || item.interviewType || "Mock interview",
              date: item.createdAt || "",
              link: "/interview-history",
              icon: "Brain",
            })),
          );
        }

        const newRecentActivity = activities
          .filter((item) => item.date)
          .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
          .slice(0, 5);
        setRecentActivity(newRecentActivity);
      } catch (error) {
        console.error("Dashboard data load error:", error);
        if (!cancelled) {
          setLoadError(
            "We couldn't load your dashboard. Your saved work is still there.",
          );
        }
      } finally {
        if (!cancelled) setDataLoading(false);
      }
    };

    loadData();

    return () => {
      cancelled = true;
    };
  }, [user, profile, reloadKey]);

  // The AI suggestion is a separate, optional request. A slow or failed call
  // never holds up the dashboard's own data.
  useEffect(() => {
    let cancelled = false;

    if (!user || !profile?.current_role || !profile?.career_goals) return;

    const fetchSuggestion = async () => {
      try {
        const data = await api.post<GeminiResponse>("/api/ai/gemini", {
          model: "gemini-2.5-flash",
          body: {
            contents: [
              {
                parts: [
                  {
                    text: `Based on this user's profile (Role: ${String(profile.current_role)}, Goal: ${String(profile.career_goals)}), provide one single, short, and actionable suggestion for their next career step. Be encouraging.`,
                  },
                ],
              },
            ],
          },
        });
        if (!cancelled) {
          setAiSuggestion(data.candidates[0].content.parts[0].text.trim());
        }
      } catch (error) {
        console.error("AI suggestion fetch failed:", error);
      }
    };

    fetchSuggestion();

    return () => {
      cancelled = true;
    };
  }, [user, profile, reloadKey]);

  const firstName = profile?.full_name?.trim().split(/\s+/)[0] || "";

  const statItems: React.ComponentProps<typeof StatCard>[] = [
    {
      icon: "FileText",
      label: "Résumés created",
      value: stats.resumes,
      link: "/resume-builder",
    },
    {
      icon: "Map",
      label: "Career roadmaps",
      value: stats.roadmaps,
      link: "/career-explorer",
    },
    {
      icon: "Brain",
      label: "Interviews practiced",
      value: stats.interviews,
      link: "/interview-history",
    },
  ];

  return (
    <div className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6">
      <header className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <div className="max-w-2xl">
          <h1 className="text-3xl font-medium tracking-[-0.03em] text-foreground sm:text-4xl">
            Discover your future{firstName ? `, ${firstName}` : ""}.
          </h1>
          <p className="mt-3 text-base leading-relaxed text-muted-foreground">
            Your résumé, roadmap and interview practice share one profile, so
            every next step builds on the last.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Button asChild variant="outline">
            <Link href="/resume-analyzer">
              Check a résumé
              <ArrowRight className="size-4" />
            </Link>
          </Button>
          <Button asChild size="lg">
            <Link href="/resume-builder">
              <FileText className="size-4" />
              Build a résumé
            </Link>
          </Button>
        </div>
      </header>

      {aiSuggestion ? (
        <div className="mb-8 flex max-w-3xl items-start gap-3 rounded-3xl border border-border bg-card shadow-[var(--shadow-card)] p-4">
          <Sparkles className="mt-0.5 size-4 shrink-0 text-primary" />
          <div>
            <p className="rule-label">AI suggestion</p>
            <p className="mt-1 text-sm leading-relaxed text-foreground">
              {aiSuggestion}
            </p>
          </div>
        </div>
      ) : null}

      {showProfileReminder && !isGuest ? (
        <Card className="mb-8 gap-0 rounded-2xl border border-warning/40 bg-card p-5">
          <div className="flex items-start gap-4">
            <span className="flex size-10 shrink-0 items-center justify-center rounded-md border border-warning/30 bg-warning/10 text-warning">
              <Target className="size-5" />
            </span>
            <div className="flex-1">
              <h2 className="text-base font-semibold tracking-tight text-foreground">
                Finish your profile
              </h2>
              <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
                Add your current role and goals so every tool can tailor its
                advice to you.
              </p>
              <Button asChild size="sm" className="mt-3">
                <Link href="/profile">Complete profile</Link>
              </Button>
            </div>
            <Button
              variant="ghost"
              size="icon-sm"
              onClick={() => setShowProfileReminder(false)}
              aria-label="Dismiss profile reminder"
            >
              <X className="size-4" />
            </Button>
          </div>
        </Card>
      ) : null}

      <section className="mb-8 grid grid-cols-1 gap-3 sm:grid-cols-3">
        {quickActions.map((action) => (
          <ActionCard key={action.link} {...action} />
        ))}
      </section>

      {isGuest ? (
        <Card className="gap-0 rounded-3xl border border-border bg-card shadow-[var(--shadow-card)] p-6 sm:p-8">
          <div className="flex flex-col gap-5 sm:flex-row sm:items-start">
            <span className="flex size-11 shrink-0 items-center justify-center rounded-md border border-border bg-secondary text-primary">
              <History className="size-5" />
            </span>
            <div className="flex-1">
              <h2 className="text-lg font-semibold tracking-tight text-foreground">
                Sign in to see your dashboard
              </h2>
              <p className="mt-1.5 max-w-xl text-sm leading-relaxed text-muted-foreground">
                Your saved résumés, roadmaps and interview history are tied to
                your account. Sign in to pick up where you left off.
              </p>
              <div className="mt-4 flex flex-wrap gap-2">
                <Button asChild>
                  <Link href="/signin">Sign in</Link>
                </Button>
                <Button asChild variant="outline">
                  <Link href="/resume-builder">Try the résumé builder</Link>
                </Button>
              </div>
            </div>
          </div>
        </Card>
      ) : dataLoading ? (
        <DashboardSkeleton />
      ) : loadError ? (
        <Card className="gap-0 rounded-2xl border border-destructive/30 bg-card p-6">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="text-base font-semibold tracking-tight text-foreground">
                Dashboard unavailable
              </h2>
              <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
                {loadError}
              </p>
            </div>
            <Button
              variant="outline"
              onClick={() => setReloadKey((key) => key + 1)}
            >
              <RefreshCw className="size-4" />
              Retry
            </Button>
          </div>
        </Card>
      ) : (
        <>
          <section className="mb-8 grid grid-cols-1 gap-3 sm:grid-cols-3">
            {statItems.map((item) => (
              <StatCard key={item.label} {...item} />
            ))}
          </section>

          <div className="grid gap-8 lg:grid-cols-[1fr_380px]">
            <div className="space-y-8">
              <SkillGapWidget profile={profile} roadmap={latestRoadmap} />
              <Suspense fallback={<TrendingJobsSkeleton />}>
                <TrendingJobs profile={profile} />
              </Suspense>
            </div>

            <Card className="h-fit gap-0 rounded-3xl border border-border bg-card shadow-[var(--shadow-card)] p-6 lg:sticky lg:top-20">
              <div className="mb-5 flex items-center justify-between">
                <h2 className="text-base font-semibold tracking-tight text-foreground">
                  Recent activity
                </h2>
                <Activity className="size-4 text-muted-foreground" />
              </div>

              {recentActivity.length > 0 ? (
                <ul className="space-y-4">
                  {recentActivity.map((activity, index) => {
                    const Icon =
                      (activity.icon && iconMap[activity.icon]) || Activity;
                    return (
                      <li key={`${activity.type}-${index}`}>
                        <Link
                          href={activity.link}
                          className="group flex items-start gap-3"
                        >
                          <span className="mt-0.5 flex size-9 shrink-0 items-center justify-center rounded-md border border-border bg-secondary text-muted-foreground transition-colors group-hover:text-foreground">
                            <Icon className="size-4" />
                          </span>
                          <span className="min-w-0 flex-1">
                            <span className="block truncate text-sm font-medium text-foreground">
                              {activity.title}
                            </span>
                            <span className="mt-0.5 block text-xs text-muted-foreground">
                              {activity.type} ·{" "}
                              {new Date(activity.date).toLocaleDateString(
                                undefined,
                                {
                                  month: "short",
                                  day: "numeric",
                                  year: "numeric",
                                },
                              )}
                            </span>
                          </span>
                          <ArrowRight className="mt-1 size-3.5 shrink-0 text-muted-foreground opacity-0 transition-opacity group-hover:opacity-100" />
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              ) : (
                <div className="py-6">
                  <h3 className="text-sm font-semibold text-foreground">
                    Nothing here yet
                  </h3>
                  <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
                    Your résumés, roadmaps and interviews will appear here as you
                    work.
                  </p>
                  <Button asChild variant="outline" size="sm" className="mt-4">
                    <Link href="/resume-builder">Build your first résumé</Link>
                  </Button>
                </div>
              )}
            </Card>
          </div>
        </>
      )}
    </div>
  );
}

function DashboardSkeleton() {
  return (
    <div aria-busy="true" aria-label="Loading your dashboard">
      <div className="mb-8 grid grid-cols-1 gap-3 sm:grid-cols-3">
        {Array.from({ length: 3 }).map((_, index) => (
          <Card
            key={index}
            className="gap-0 rounded-3xl border border-border bg-card shadow-[var(--shadow-card)] p-5"
          >
            <div className="flex items-center gap-4">
              <Skeleton className="size-10 rounded-md" />
              <div className="flex-1">
                <Skeleton className="h-6 w-12" />
                <Skeleton className="mt-2 h-3 w-24" />
              </div>
            </div>
          </Card>
        ))}
      </div>

      <div className="grid gap-8 lg:grid-cols-[1fr_380px]">
        <div className="space-y-8">
          <Card className="gap-0 rounded-3xl border border-border bg-card shadow-[var(--shadow-card)] p-6">
            <Skeleton className="h-5 w-40" />
            <Skeleton className="mt-3 h-4 w-full max-w-md" />
            <div className="mt-5 flex flex-wrap gap-2">
              <Skeleton className="h-8 w-28 rounded-md" />
              <Skeleton className="h-8 w-36 rounded-md" />
              <Skeleton className="h-8 w-24 rounded-md" />
            </div>
          </Card>
          <TrendingJobsSkeleton />
        </div>

        <Card className="h-fit gap-0 rounded-3xl border border-border bg-card shadow-[var(--shadow-card)] p-6">
          <Skeleton className="h-5 w-32" />
          <div className="mt-5 space-y-4">
            {Array.from({ length: 4 }).map((_, index) => (
              <div key={index} className="flex items-start gap-3">
                <Skeleton className="size-9 rounded-md" />
                <div className="flex-1">
                  <Skeleton className="h-4 w-40" />
                  <Skeleton className="mt-2 h-3 w-28" />
                </div>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
}

function TrendingJobsSkeleton() {
  return (
    <div className="space-y-4">
      <Skeleton className="h-6 w-56" />
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 6 }).map((_, index) => (
          <Card
            key={index}
            className="gap-0 rounded-3xl border border-border bg-card shadow-[var(--shadow-card)] p-4"
          >
            <Skeleton className="h-3 w-16" />
            <Skeleton className="mt-2.5 h-4 w-32" />
          </Card>
        ))}
      </div>
    </div>
  );
}
