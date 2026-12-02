"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { api } from "@/api/client";
import { getCachedData, setCachedData } from "@/utils/cache";
import { Target, ArrowRight, RefreshCw } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import type { CareerRoadmap, Profile } from "@/lib/types";

interface RoadmapMilestone {
  skills_gained?: string[];
}

interface GeminiResponse {
  candidates: Array<{
    content: {
      parts: Array<{ text: string }>;
    };
  }>;
}

interface SkillGapWidgetProps {
  profile: Profile | null;
  roadmap: CareerRoadmap | null;
}

export default function SkillGapWidget({ profile, roadmap }: SkillGapWidgetProps) {
  const [skillGaps, setSkillGaps] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);
  const [reloadKey, setReloadKey] = useState(0);
  const router = useRouter();

  const hasInputs = Boolean(
    profile?.skills?.length &&
      roadmap &&
      Array.isArray(roadmap.milestones) &&
      roadmap.milestones.length > 0,
  );

  useEffect(() => {
    if (!hasInputs) {
       
      setIsLoading(false);
      return;
    }

    let cancelled = false;

    const analyzeGaps = async () => {
      setIsLoading(true);
      setLoadError(false);
      try {
        const userSkills = profile?.skills || [];
        const milestones = Array.isArray(roadmap?.milestones)
          ? (roadmap?.milestones as RoadmapMilestone[])
          : [];
        const requiredSkills = milestones.flatMap((m) => m.skills_gained || []);
        const uniqueRequiredSkills = [...new Set(requiredSkills)];

        if (uniqueRequiredSkills.length === 0) {
          if (!cancelled) setSkillGaps([]);
          return;
        }

        const cacheKey = `skill_gaps_${(roadmap?.career_goal || "").toLowerCase()}_${[...userSkills].sort().join(",").toLowerCase()}`;
        const cached = getCachedData<string[]>(cacheKey);
        if (cached) {
          if (!cancelled) setSkillGaps(cached);
          return;
        }

        const prompt = `
          Analyze the user's skills for their goal of '${roadmap?.career_goal}'.

          - User's skills: [${userSkills.join(", ")}]
          - Required skills: [${uniqueRequiredSkills.join(", ")}]

          Identify the top 5 most important skills the user should focus on. This should be a mix of:
          1.  **Missing Skills**: Skills required for the role that the user doesn't have.
          2.  **Skills to Improve**: Skills the user has, but could be improved for this specific career goal (label them like "Advanced JavaScript" or "React (State Management)").

          Return ONLY a valid JSON object with the structure: { "skill_gaps": ["string"] }`;

        const data = await api.post<GeminiResponse>("/api/ai/gemini", {
          model: "gemini-2.5-flash",
          body: {
            contents: [{ parts: [{ text: prompt }] }],
            generationConfig: { responseMimeType: "application/json" },
          },
        });
        const jsonString = data.candidates[0].content.parts[0].text;
        const result = JSON.parse(jsonString) as { skill_gaps?: string[] };

        setCachedData(cacheKey, result.skill_gaps || []);
        if (!cancelled) setSkillGaps(result.skill_gaps || []);
      } catch (error) {
        console.error("Error analyzing skill gaps:", error);
        if (!cancelled) {
          setSkillGaps([]);
          setLoadError(true);
        }
      } finally {
        if (!cancelled) setIsLoading(false);
      }
    };

    analyzeGaps();

    return () => {
      cancelled = true;
    };
  }, [profile, roadmap, reloadKey, hasInputs]);

  const handleSkillClick = (skill: string) => {
    router.push(`/learning-hub?search=${encodeURIComponent(skill)}`);
  };

  if (!hasInputs) {
    return (
      <Card className="gap-0 rounded-lg border border-border bg-card p-6 shadow-none">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-3">
            <Target className="mt-0.5 size-5 shrink-0 text-muted-foreground" />
            <div>
              <h3 className="text-base font-semibold tracking-tight text-foreground">
                Skills to Develop
              </h3>
              <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
                Build a career roadmap to see which skills are worth learning
                next.
              </p>
            </div>
          </div>
          <Button asChild variant="outline" size="sm" className="shrink-0">
            <Link href="/career-explorer">Build a roadmap</Link>
          </Button>
        </div>
      </Card>
    );
  }

  if (isLoading) {
    return (
      <Card
        className="gap-0 rounded-lg border border-border bg-card p-6 shadow-none"
        aria-busy="true"
        aria-label="Analyzing your skill gaps"
      >
        <Skeleton className="h-5 w-40" />
        <Skeleton className="mt-3 h-4 w-full max-w-md" />
        <div className="mt-5 flex flex-wrap gap-2">
          <Skeleton className="h-8 w-28 rounded-md" />
          <Skeleton className="h-8 w-36 rounded-md" />
          <Skeleton className="h-8 w-24 rounded-md" />
          <Skeleton className="h-8 w-32 rounded-md" />
        </div>
      </Card>
    );
  }

  if (loadError) {
    return (
      <Card className="gap-0 rounded-lg border border-border bg-card p-6 shadow-none">
        <div className="flex items-start gap-3">
          <Target className="mt-0.5 size-5 shrink-0 text-muted-foreground" />
          <div className="flex-1">
            <h3 className="text-base font-semibold tracking-tight text-foreground">
              Skills to Develop
            </h3>
            <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
              We couldn&apos;t analyze your skill gaps just now. Your roadmap is
              still saved.
            </p>
          </div>
          <Button
            variant="outline"
            size="sm"
            onClick={() => setReloadKey((key) => key + 1)}
          >
            <RefreshCw className="size-3.5" />
            Retry
          </Button>
        </div>
      </Card>
    );
  }

  if (skillGaps.length === 0) {
    return (
      <Card className="gap-0 rounded-lg border border-border bg-card p-6 shadow-none">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-3">
            <Target className="mt-0.5 size-5 shrink-0 text-muted-foreground" />
            <div>
              <h3 className="text-base font-semibold tracking-tight text-foreground">
                Skills to Develop
              </h3>
              <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
                No skill gaps found for this roadmap yet. Add a new career goal
                to keep the plan current.
              </p>
            </div>
          </div>
          <Button asChild variant="outline" size="sm" className="shrink-0">
            <Link href="/career-explorer">Update roadmap</Link>
          </Button>
        </div>
      </Card>
    );
  }

  return (
    <Card className="gap-0 rounded-lg border border-border bg-card p-6 shadow-none">
      <h3 className="flex items-center gap-2 text-base font-semibold tracking-tight text-foreground">
        <Target className="size-5 text-primary" />
        Your path to {roadmap?.career_goal}
      </h3>
      <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
        Based on your roadmap, these are the skills to focus on next. Select one
        to find learning resources.
      </p>
      <div className="mt-4 flex flex-wrap gap-2">
        {skillGaps.map((skill) => (
          <Button
            key={skill}
            variant="outline"
            size="sm"
            onClick={() => handleSkillClick(skill)}
            className="group rounded-md border-border bg-card text-foreground hover:bg-secondary"
          >
            {skill}
            <ArrowRight className="size-3.5 text-muted-foreground opacity-0 transition-opacity group-hover:opacity-100" />
          </Button>
        ))}
      </div>
    </Card>
  );
}
