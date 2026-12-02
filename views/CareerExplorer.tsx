"use client";

import { useState, useEffect } from 'react';
import type { ReactNode } from 'react';
import type { LucideIcon } from 'lucide-react';
import Link from 'next/link';
import { generateAIResponse } from '@/services/ai/openRouterService';
import {
    Loader2, Sparkles, BookOpen, BrainCircuit, HeartPulse, Palette, Briefcase,
    Atom, ArrowLeft, Target, TrendingUp, Youtube, Globe, FileText, CalendarDays,
    CheckCircle, Search, History, ArrowRight, ChevronDown,
} from 'lucide-react';
import { api, getToken, getUserId } from '@/api/client';
import { getCachedData as getCached, setCachedData as setCached } from '@/utils/cache';
import { useAppUser } from '@/lib/user-context';
import type { AuthUser, Profile } from '@/lib/types';
import { PageHeader } from '@/components/page-header';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Progress } from '@/components/ui/progress';
import { Switch } from '@/components/ui/switch';
import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';

interface ExplorerProfile extends Profile {
  current_role?: string;
  availability_hours_per_week?: number;
}

interface CareerField {
  name: string;
  icon: LucideIcon;
}

interface RoadmapResource {
  title: string;
  type: string;
  provider: string;
  search_query: string;
}

interface RoadmapMilestone {
  title: string;
  description: string;
  skills_gained: string[];
  suggested_resources: RoadmapResource[];
  status?: string;
}

interface Roadmap {
  _id?: string;
  id?: string;
  career_goal: string;
  timeline_months: number;
  milestones: RoadmapMilestone[];
  completed_resources?: string[];
}

interface RoadmapHistoryItem {
  _id?: string;
  id?: string;
  career_goal?: string;
  createdAt?: string;
  created_at?: string;
}

interface RoadmapCache {
  roadmap: Roadmap;
  completedMilestones: Set<string>;
  completedResources: Set<string>;
}

type StudyPlan = Record<string, string[]>;

type Step = 'fieldSelection' | 'roleInput' | 'generating' | 'roadmapDisplay';

const careerFields: CareerField[] = [
  { name: 'Technology', icon: BrainCircuit },
  { name: 'Healthcare', icon: HeartPulse },
  { name: 'Creative & arts', icon: Palette },
  { name: 'Business & finance', icon: Briefcase },
  { name: 'Engineering', icon: Atom },
];

const resourceIcons: Record<string, ReactNode> = {
  Course: <BookOpen className="size-4" />,
  Video: <Youtube className="size-4" />,
  Article: <FileText className="size-4" />,
  Book: <BookOpen className="size-4" />,
  default: <Globe className="size-4" />,
};

// --- Roadmap progress caching (Sets need array conversion for JSON) ---
const getCacheKeyForJob = (jobTitle: string) => `roadmap_progress_${jobTitle.trim().toLowerCase().replace(/\s+/g, '_')}`;

const getCachedData = (jobTitle: string): RoadmapCache | null => {
  const data = getCached<RoadmapCache>(getCacheKeyForJob(jobTitle));
  if (!data) return null;
  data.completedMilestones = new Set(data.completedMilestones);
  data.completedResources = new Set(data.completedResources);
  return data;
};

const setCachedData = (jobTitle: string, data: RoadmapCache) => {
  setCached(getCacheKeyForJob(jobTitle), {
    ...data,
    completedMilestones: [...data.completedMilestones],
    completedResources: [...data.completedResources],
  });
};
// --- End caching logic ---

const formatDate = (value?: string) => {
  if (!value) return '—';
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? '—' : date.toLocaleDateString();
};

interface RoadmapHistoryProps {
  history: RoadmapHistoryItem[];
  onSelect: (item: RoadmapHistoryItem) => void;
  isLoading: boolean;
  error: string | null;
  onRetry: () => void;
}

const RoadmapHistory = ({ history, onSelect, isLoading, error, onRetry }: RoadmapHistoryProps) => {
  return (
    <div className="rounded-3xl border border-border bg-card shadow-[var(--shadow-card)] p-5">
      <h3 className="flex items-center gap-2 text-sm font-semibold text-foreground">
        <History className="size-4 text-primary" aria-hidden />
        Saved roadmaps
      </h3>

      {isLoading ? (
        <div className="mt-4 space-y-2" aria-busy="true" aria-label="Loading saved roadmaps">
          <Skeleton className="h-12 rounded-md" />
          <Skeleton className="h-12 rounded-md" />
        </div>
      ) : error ? (
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
          <p role="alert" className="text-sm text-destructive">{error}</p>
          <Button type="button" size="sm" variant="outline" onClick={onRetry}>Try again</Button>
        </div>
      ) : history.length > 0 ? (
        <ul className="mt-4 space-y-2">
          {history.map((item, index) => (
            <li key={item._id || item.id || `roadmap-${index}`}>
              <button
                type="button"
                onClick={() => onSelect(item)}
                className="flex w-full items-center justify-between gap-3 rounded-md border border-border p-3 text-left transition-colors hover:bg-muted/60 focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50"
              >
                <span className="min-w-0">
                  <span className="block truncate text-sm font-medium text-foreground">{item.career_goal}</span>
                  <span className="mt-0.5 block text-xs text-muted-foreground">
                    Created {formatDate(item.createdAt || item.created_at)}
                  </span>
                </span>
                <ArrowRight className="size-4 shrink-0 text-muted-foreground" aria-hidden />
              </button>
            </li>
          ))}
        </ul>
      ) : (
        <p className="mt-3 text-sm text-muted-foreground">
          No saved roadmaps yet. Generate one below and it will show up here.
        </p>
      )}
    </div>
  );
};

export default function CareerExplorer() {
  const [step, setStep] = useState<Step>('fieldSelection');
  const [selectedField, setSelectedField] = useState<CareerField | null>(null);
  const [jobTitle, setJobTitle] = useState('');
  const [roadmap, setRoadmap] = useState<Roadmap | null>(null);
  const [studyPlan, setStudyPlan] = useState<StudyPlan | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [planTypeLoading, setPlanTypeLoading] = useState<'weekly' | 'monthly' | null>(null);
  const [customizationRequest, setCustomizationRequest] = useState('');
  const [completedResources, setCompletedResources] = useState<Set<string>>(new Set());
  const [completedMilestones, setCompletedMilestones] = useState<Set<string>>(new Set());
  const [congratsMessage, setCongratsMessage] = useState('');
  const [progress, setProgress] = useState(0);
  const [history, setHistory] = useState<RoadmapHistoryItem[]>([]);
  const [isHistoryLoading, setIsHistoryLoading] = useState(true);
  const [historyError, setHistoryError] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [planError, setPlanError] = useState<string | null>(null);

  const { profile, user } = useAppUser() as {
    profile: ExplorerProfile | null;
    user: AuthUser | null;
  };

  useEffect(() => {
    if (roadmap && roadmap.milestones) {
      const totalMilestones = roadmap.milestones.length;
      if (totalMilestones > 0) {
        setProgress(Math.round((completedMilestones.size / totalMilestones) * 100));
      }
    }
  }, [roadmap, completedMilestones]);

  const fetchRoadmapHistory = async () => {
    // Guests have no real user id — avoid sending `demo_user` to Supabase.
    if (!getToken() || getUserId() === 'demo_user') {
      setHistory([]);
      setHistoryError(null);
      setIsHistoryLoading(false);
      return;
    }

    setIsHistoryLoading(true);
    setHistoryError(null);
    try {
      const data = await api.get<RoadmapHistoryItem[]>(`/api/roadmaps?userId=${getUserId()}`);
      setHistory(data || []);
    } catch (fetchError) {
      console.error('Error fetching roadmap history:', fetchError);
      setHistory([]);
      setHistoryError('Could not load your saved roadmaps.');
    } finally {
      setIsHistoryLoading(false);
    }
  };

  useEffect(() => {
    fetchRoadmapHistory();
     
  }, [user]);

  const handleResourceComplete = (resourceQuery: string) => {
    if (completedResources.has(resourceQuery)) return;
    const nextResources = new Set(completedResources).add(resourceQuery);
    setCompletedResources(nextResources);
    if (roadmap) {
      setCachedData(jobTitle, { roadmap, completedMilestones, completedResources: nextResources });
    }
    setCongratsMessage('Resource completed. One step closer.');
    setTimeout(() => setCongratsMessage(''), 3000);
  };

  const handleMilestoneToggle = (milestoneTitle: string) => {
    const nextMilestones = new Set(completedMilestones);
    if (nextMilestones.has(milestoneTitle)) {
      nextMilestones.delete(milestoneTitle);
      setCongratsMessage('');
    } else {
      nextMilestones.add(milestoneTitle);
      setCongratsMessage('Milestone complete.');
      setTimeout(() => setCongratsMessage(''), 3000);
    }
    setCompletedMilestones(nextMilestones);
    if (roadmap) {
      setCachedData(jobTitle, { roadmap, completedMilestones: nextMilestones, completedResources });
    }
  };

  const handleFieldSelect = (field: CareerField) => {
    setSelectedField(field);
    setError(null);
    setStep('roleInput');
  };

  const handleSelectHistoricalRoadmap = async (roadmapItem: RoadmapHistoryItem) => {
    setIsLoading(true);
    setHistoryError(null);
    setError(null);
    try {
      const data = await api.get<Roadmap>(`/api/roadmaps/${roadmapItem._id || roadmapItem.id}`);
      setRoadmap(data);
      setJobTitle(data.career_goal);
      setCompletedMilestones(new Set<string>(data.milestones?.filter((milestone) => milestone.status === 'completed').map((milestone) => milestone.title) || []));
      setCompletedResources(new Set<string>(data.completed_resources || []));
      setStep('roadmapDisplay');
    } catch (loadError) {
      console.error('Error fetching roadmap details:', loadError);
      setHistoryError('Could not load that roadmap. Select it again to retry.');
    } finally {
      setIsLoading(false);
    }
  };

  const generateRoadmap = async () => {
    if (!jobTitle.trim()) return;

    const cachedData = getCachedData(jobTitle);
    if (cachedData) {
      setRoadmap(cachedData.roadmap);
      setCompletedMilestones(cachedData.completedMilestones);
      setCompletedResources(cachedData.completedResources);
      setError(null);
      setStep('roadmapDisplay');
      return;
    }

    setIsLoading(true);
    setStudyPlan(null);
    setCompletedResources(new Set());
    setCompletedMilestones(new Set());
    setProgress(0);
    setError(null);
    setStep('generating');

    try {
      const userSkills = profile?.skills?.join(', ') || 'No skills listed';
      const prompt = `
        You are an expert career counselor. Create a personalized career roadmap for a user who wants to become a "${jobTitle}" in "${selectedField?.name}".
        USER PROFILE: Current Role: ${profile?.current_role || 'N/A'}, Existing Skills: ${userSkills}.
        Create 5-6 milestones. For each, provide a "title", "description", an array of "skills_gained", and an array of 2-3 "suggested_resources".
        Each resource MUST be an object with "title", "type" (Course, Video, Article, Book), "provider", and a "search_query".
        The "search_query" should be a concise and effective string to find that specific resource online (e.g., 'CS50 Introduction to Computer Science Harvard'). Do NOT provide a URL.
        Return ONLY a valid JSON object with the structure: { "career_goal": "string", "timeline_months": number, "milestones": [ { "title": "string", "description": "string", "skills_gained": ["string"], "suggested_resources": [ { "title": "string", "type": "string", "provider": "string", "search_query": "string" } ] } ] }`;

      const responseText = await generateAIResponse(prompt, '', 'explorer');
      const result = JSON.parse(responseText) as Roadmap;
      setRoadmap(result);

      // Guests can generate a roadmap, but it is only persisted for signed-in users.
      if (user && getToken() && getUserId() !== 'demo_user') {
        try {
          await api.post('/api/roadmaps', {
            userId: getUserId(),
            career_goal: result.career_goal,
            title: result.career_goal,
            timeline_months: result.timeline_months,
            milestones: result.milestones,
            ai_generated: true,
            progress_percentage: 0,
          });
        } catch (saveError) {
          console.error('Could not save roadmap:', saveError);
        }
      }

      setCachedData(jobTitle, { roadmap: result, completedMilestones: new Set(), completedResources: new Set() });
      setStep('roadmapDisplay');
      fetchRoadmapHistory();
    } catch (generateError) {
      console.error('Roadmap generation error:', generateError);
      if (generateError instanceof Error && (generateError.message.includes('429') || generateError.message.includes('rate limit'))) {
        setError('The AI generation limit has been reached. Wait a minute and try again.');
      } else {
        setError('Could not generate a roadmap. Check your connection and try again.');
      }
      setStep('roleInput');
    } finally {
      setIsLoading(false);
    }
  };

  const generateStudyPlan = async (planType: 'weekly' | 'monthly') => {
    if (!roadmap) return;
    setPlanTypeLoading(planType);
    setStudyPlan(null);
    setPlanError(null);

    try {
      const prompt = `
        Based on this career roadmap for a "${roadmap.career_goal}", create a detailed ${planType} study plan.
        The user's available time is ${profile?.availability_hours_per_week || 10} hours/week.
        User's customization request: "${customizationRequest || 'None'}".
        Roadmap: ${JSON.stringify(roadmap.milestones, null, 2)}
        Return ONLY a valid JSON object. For a "weekly" plan, keys should be "Week 1", "Week 2", etc. For "monthly", use "Month 1", etc. Each period should contain an array of specific tasks as strings.`;

      const responseText = await generateAIResponse(prompt, '', 'explorer');
      setStudyPlan(JSON.parse(responseText) as StudyPlan);
    } catch (planGenerationError) {
      console.error('Study plan generation error:', planGenerationError);
      setPlanError('Could not generate the study plan. Try again.');
    } finally {
      setPlanTypeLoading(null);
    }
  };

  const reset = () => {
    setStep('fieldSelection');
    setSelectedField(null);
    setJobTitle('');
    setRoadmap(null);
    setStudyPlan(null);
    setCustomizationRequest('');
    setCompletedResources(new Set());
    setCompletedMilestones(new Set());
    setProgress(0);
    setError(null);
    setPlanError(null);
  };

  const renderContent = () => {
    switch (step) {
      case 'generating':
        return (
          <div className="w-full space-y-6" aria-busy="true" aria-label="Generating your roadmap">
            <div className="text-center">
              <h2 className="text-2xl font-semibold tracking-tight text-foreground">
                Building your plan for {jobTitle}
              </h2>
              <p className="mt-2 text-sm text-muted-foreground">
                Mapping milestones, skills and learning resources.
              </p>
            </div>
            <Skeleton className="h-2 w-full rounded-full" />
            <div className="space-y-3">
              {[0, 1, 2, 3].map((index) => (
                <div key={index} className="rounded-2xl border border-border p-4">
                  <Skeleton className="h-4 w-1/3" />
                  <Skeleton className="mt-3 h-3 w-full" />
                  <Skeleton className="mt-2 h-3 w-2/3" />
                </div>
              ))}
            </div>
          </div>
        );

      case 'roadmapDisplay':
        return (
          <div>
            <div className="mb-6">
              <h2 className="text-2xl font-semibold tracking-tight text-foreground">
                Your roadmap to becoming a {roadmap?.career_goal}
              </h2>
              <p className="mt-1 text-sm text-muted-foreground">
                {roadmap?.timeline_months
                  ? `Estimated timeline: ${roadmap.timeline_months} months`
                  : 'Timeline not specified'}
              </p>
            </div>

            {!user ? (
              <div className="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-md border border-border bg-muted/60 p-4">
                <p className="text-sm text-muted-foreground">Sign in to save this roadmap and track progress.</p>
                <Button asChild size="sm" variant="outline">
                  <Link href="/signin">Sign in</Link>
                </Button>
              </div>
            ) : null}

            <div className="mb-8">
              <div className="mb-2 flex items-center justify-between">
                <span className="rule-label">Milestone progress</span>
                <span className="tabular text-sm font-medium text-foreground">{progress}%</span>
              </div>
              <Progress value={progress} className="h-2 bg-secondary" />
            </div>

            <div className="mb-6 rounded-2xl border border-border p-4 sm:p-5">
              <h3 className="text-sm font-semibold text-foreground">Generate a study schedule</h3>
              <p className="mt-1 text-xs text-muted-foreground">
                Turn the milestones into a weekly or monthly plan of specific tasks.
              </p>
              <Textarea
                value={customizationRequest}
                onChange={(event) => setCustomizationRequest(event.target.value)}
                placeholder="Optional: focus on video courses, add more practical projects…"
                className="mt-3 resize-none"
                rows={2}
              />
              <div className="mt-3 flex flex-wrap gap-2">
                <Button
                  type="button"
                  onClick={() => generateStudyPlan('weekly')}
                  disabled={!!planTypeLoading}
                >
                  {planTypeLoading === 'weekly' ? (
                    <Loader2 className="size-4 animate-spin" aria-hidden />
                  ) : (
                    <CalendarDays className="size-4" aria-hidden />
                  )}
                  Weekly plan
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => generateStudyPlan('monthly')}
                  disabled={!!planTypeLoading}
                >
                  {planTypeLoading === 'monthly' ? (
                    <Loader2 className="size-4 animate-spin" aria-hidden />
                  ) : (
                    <CalendarDays className="size-4" aria-hidden />
                  )}
                  Monthly plan
                </Button>
              </div>
              {planError ? (
                <p role="alert" className="mt-3 text-sm text-destructive">{planError}</p>
              ) : null}
            </div>

            {planTypeLoading ? (
              <Card className="mb-6 gap-0 rounded-3xl border border-border bg-card shadow-[var(--shadow-card)] p-5" aria-busy="true" aria-label="Building your study plan">
                <Skeleton className="h-5 w-40" />
                <div className="mt-4 space-y-2">
                  <Skeleton className="h-4 w-full" />
                  <Skeleton className="h-4 w-5/6" />
                  <Skeleton className="h-4 w-2/3" />
                </div>
              </Card>
            ) : null}

            {studyPlan ? (
              <Card className="mb-6 gap-0 rounded-3xl border border-border bg-card shadow-[var(--shadow-card)] p-5 sm:p-6">
                <h3 className="text-lg font-semibold text-foreground">Your study plan</h3>
                <div className="mt-4 space-y-4">
                  {Object.entries(studyPlan).map(([period, tasks]) => (
                    <div key={period}>
                      <h4 className="border-b border-border pb-1 text-sm font-semibold text-primary">{period}</h4>
                      <ul className="mt-2 list-inside list-disc space-y-1 text-sm text-foreground/90">
                        {Array.isArray(tasks) && tasks.map((task, index) => <li key={index}>{task}</li>)}
                      </ul>
                    </div>
                  ))}
                </div>
              </Card>
            ) : null}

            <div className="space-y-3">
              {roadmap?.milestones?.map((milestone, index) => {
                const isComplete = completedMilestones.has(milestone.title);
                return (
                  <details key={index} className="group rounded-3xl border border-border bg-card shadow-[var(--shadow-card)]">
                    <summary className="flex cursor-pointer list-none items-center gap-3 p-4">
                      <Switch
                        checked={isComplete}
                        onCheckedChange={() => handleMilestoneToggle(milestone.title)}
                        onClick={(event) => event.stopPropagation()}
                        aria-label={`Mark ${milestone.title} as complete`}
                      />
                      <span className={`flex size-8 shrink-0 items-center justify-center rounded-md border ${
                        isComplete
                          ? 'border-success/40 bg-success/10 text-success'
                          : 'border-border bg-secondary text-muted-foreground'
                      }`}>
                        {isComplete
                          ? <CheckCircle className="size-4" aria-hidden />
                          : <Target className="size-4" aria-hidden />}
                      </span>
                      <span className={`flex-1 text-sm font-medium ${isComplete ? 'text-muted-foreground line-through' : 'text-foreground'}`}>
                        {milestone.title}
                      </span>
                      <ChevronDown className="size-4 shrink-0 text-muted-foreground transition-transform group-open:rotate-180" aria-hidden />
                    </summary>

                    <div className="border-t border-border p-4 sm:pl-16">
                      <p className="text-sm leading-relaxed text-muted-foreground">{milestone.description}</p>

                      <h5 className="mt-4 flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.14em] text-foreground">
                        <TrendingUp className="size-4 text-primary" aria-hidden />
                        Skills to gain
                      </h5>
                      <div className="mt-2 flex flex-wrap gap-1.5">
                        {milestone.skills_gained.map((skill) => (
                          <Badge key={skill} variant="secondary" className="font-normal">{skill}</Badge>
                        ))}
                      </div>

                      <h5 className="mt-5 flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.14em] text-foreground">
                        <BookOpen className="size-4 text-primary" aria-hidden />
                        Learning resources
                      </h5>
                      <div className="mt-2 space-y-1">
                        {milestone.suggested_resources.map((resource) => {
                          const searchUrl = resource.type === 'Video'
                            ? `https://www.youtube.com/results?search_query=${encodeURIComponent(resource.search_query)}`
                            : `https://www.google.com/search?q=${encodeURIComponent(resource.search_query)}`;

                          return (
                            <a
                              href={searchUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              key={resource.search_query}
                              onClick={() => handleResourceComplete(resource.search_query)}
                              className={`flex items-center gap-3 rounded-md p-2 transition-colors hover:bg-muted ${
                                completedResources.has(resource.search_query) ? 'opacity-50 line-through' : ''
                              }`}
                            >
                              <span className="shrink-0 text-muted-foreground">{resourceIcons[resource.type] || resourceIcons.default}</span>
                              <span className="min-w-0 flex-1">
                                <span className="block text-sm font-medium text-foreground">{resource.title}</span>
                                <span className="block text-xs text-muted-foreground">{resource.provider} · {resource.type}</span>
                              </span>
                              <Search className="size-4 shrink-0 text-muted-foreground" aria-hidden />
                            </a>
                          );
                        })}
                      </div>
                    </div>
                  </details>
                );
              })}
            </div>
          </div>
        );

      case 'roleInput':
        return (
          <div className="mx-auto w-full max-w-xl text-center">
            <Button
              type="button"
              variant="ghost"
              onClick={() => setStep('fieldSelection')}
              className="mb-6"
            >
              <ArrowLeft className="size-4" aria-hidden />
              Back to fields
            </Button>

            {selectedField ? <selectedField.icon className="mx-auto size-10 text-primary" aria-hidden /> : null}

            <h2 className="mt-4 text-2xl font-semibold tracking-tight text-foreground">
              What role are you aiming for in {selectedField?.name}?
            </h2>
            <p className="mt-2 text-sm text-muted-foreground">
              Enter a specific job title so the plan can be targeted.
            </p>

            <Input
              value={jobTitle}
              onChange={(event) => setJobTitle(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === 'Enter') {
                  event.preventDefault();
                  generateRoadmap();
                }
              }}
              placeholder="e.g. UX designer, financial analyst…"
              className="mt-5 h-11 text-center sm:h-10"
              aria-label="Target job title"
            />

            <Button
              type="button"
              size="lg"
              onClick={generateRoadmap}
              disabled={!jobTitle.trim() || isLoading}
              className="mt-4"
            >
              <Sparkles className="size-4" aria-hidden />
              Generate my roadmap
            </Button>

            {error ? (
              <div className="mt-4 flex flex-wrap items-center justify-center gap-3 rounded-md border border-destructive/30 bg-destructive/5 p-3">
                <p role="alert" className="text-sm text-destructive">{error}</p>
                <Button type="button" size="sm" variant="outline" onClick={generateRoadmap}>
                  Try again
                </Button>
              </div>
            ) : null}
          </div>
        );

      case 'fieldSelection':
      default:
        return (
          <div>
            <div className="text-center">
              <h2 className="text-2xl font-semibold tracking-tight text-foreground">Explore your career path</h2>
              <p className="mt-2 text-sm text-muted-foreground">
                Pick a field, then name the role you want to grow into.
              </p>
            </div>

            {!user ? (
              <div className="mx-auto mt-6 flex max-w-2xl flex-wrap items-center justify-between gap-3 rounded-md border border-border bg-muted/60 p-4">
                <p className="text-sm text-muted-foreground">Sign in to save roadmaps and pick up where you left off.</p>
                <Button asChild size="sm" variant="outline">
                  <Link href="/signin">Sign in</Link>
                </Button>
              </div>
            ) : null}

            <div className="mx-auto mt-6 max-w-3xl">
              <RoadmapHistory
                history={history}
                onSelect={handleSelectHistoricalRoadmap}
                isLoading={isHistoryLoading}
                error={historyError}
                onRetry={fetchRoadmapHistory}
              />
            </div>

            <div className="mx-auto mt-6 grid max-w-4xl grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
              {careerFields.map((field) => (
                <button
                  key={field.name}
                  type="button"
                  onClick={() => handleFieldSelect(field)}
                  className="flex flex-col items-center gap-3 rounded-3xl border border-border bg-card shadow-[var(--shadow-card)] p-6 text-center transition-colors hover:border-foreground/25 hover:bg-muted/50 focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50"
                >
                  <field.icon className="size-8 text-primary" aria-hidden />
                  <span className="text-sm font-medium text-foreground">{field.name}</span>
                </button>
              ))}
            </div>
          </div>
        );
    }
  };

  return (
    <div className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6">
      <div
        aria-live="polite"
        className={`fixed right-4 top-20 z-50 rounded-md border border-success/30 bg-card px-4 py-3 text-sm font-medium text-success shadow-sm transition-all duration-300 ${
          congratsMessage ? 'translate-y-0 opacity-100' : 'pointer-events-none -translate-y-2 opacity-0'
        }`}
      >
        {congratsMessage}
      </div>

      <PageHeader
        title="Plan your next career move"
        description="Explore roles, essential skills, and structured learning paths."
        actions={
          step === 'roadmapDisplay' ? (
            <Button type="button" variant="outline" onClick={reset}>
              Start new plan
            </Button>
          ) : undefined
        }
      />

      <div>{renderContent()}</div>
    </div>
  );
}
