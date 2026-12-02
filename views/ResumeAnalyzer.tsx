"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { api, getUserId } from "@/api/client";
import {
  Upload,
  FileText,
  Search,
  Loader2,
  Lightbulb,
  CheckCircle,
  AlertTriangle,
  ClipboardPaste,
  Briefcase,
  History,
  ArrowRight,
  ShieldCheck,
  RefreshCw,
  AlertCircle,
} from "lucide-react";
import { PageHeader } from "@/components/page-header";
import AnalyzerBackground from "@/components/Resume/AnalyzerBackground";
import ScoreGauge from "@/components/Resume/ScoreGauge";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { useAppUser } from "@/lib/user-context";
import type { ResumeAnalysis } from "@/lib/types";

const MAX_FILE_BYTES = 5 * 1024 * 1024;

type AnalysisRecord = ResumeAnalysis & {
  job_match_score?: number;
  improvement_suggestions?: string[];
  suitable_roles?: string[];
  missing_keywords?: string[];
};

interface NormalizedAnalysis {
  fileName: string;
  jobDescription: string;
  matchScore: number | null;
  missingKeywords: string[];
  improvementSuggestions: string[];
  suitableRoles: string[];
  analysisDate?: string;
}

const toStringArray = (value: unknown): string[] =>
  Array.isArray(value)
    ? value.filter(
        (item): item is string =>
          typeof item === "string" && item.trim().length > 0,
      )
    : [];

const normalizeAnalysis = (raw: AnalysisRecord): NormalizedAnalysis => {
  const record = raw as Record<string, unknown>;
  const score = record.job_match_score ?? record.matchScore;
  const date = record.analysisDate ?? record.createdAt;

  return {
    fileName: typeof record.fileName === "string" ? record.fileName : "",
    jobDescription:
      typeof record.jobDescription === "string" ? record.jobDescription : "",
    matchScore:
      typeof score === "number" && Number.isFinite(score) ? score : null,
    missingKeywords: toStringArray(
      record.missing_keywords ?? record.missingKeywords,
    ),
    improvementSuggestions: toStringArray(
      record.improvement_suggestions ?? record.improvementSuggestions,
    ),
    suitableRoles: toStringArray(record.suitable_roles ?? record.suitableRoles),
    analysisDate: typeof date === "string" ? date : undefined,
  };
};

export default function ResumeAnalyzer() {
  const { user } = useAppUser();
  const isGuest = !user;
  const [file, setFile] = useState<File | null>(null);
  const [jobDescription, setJobDescription] = useState("");
  const [isProcessing, setIsProcessing] = useState(false);
  const [analysis, setAnalysis] = useState<NormalizedAnalysis | null>(null);
  const [history, setHistory] = useState<NormalizedAnalysis[]>([]);
  const [activeTab, setActiveTab] = useState<"analyze" | "history">("analyze");
  const [fileError, setFileError] = useState<string | null>(null);
  const [analysisError, setAnalysisError] = useState<string | null>(null);
  const [historyLoading, setHistoryLoading] = useState(true);
  const [historyError, setHistoryError] = useState(false);
  const [historyReloadKey, setHistoryReloadKey] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  const fetchHistory = useCallback(async () => {
    if (isGuest) {
      setHistoryLoading(false);
      return;
    }

    setHistoryLoading(true);
    setHistoryError(false);
    try {
      const data = await api.get<AnalysisRecord[]>(
        `/api/resumes/analyses?userId=${getUserId()}`,
      );
      setHistory(data.map(normalizeAnalysis));
    } catch (err) {
      console.error("Error fetching analysis history:", err);
      setHistoryError(true);
      setHistory([]);
    } finally {
      setHistoryLoading(false);
    }
  }, [isGuest]);

  useEffect(() => {
     
    if (!isGuest) fetchHistory();
  }, [fetchHistory, isGuest, historyReloadKey]);

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0];
    setFileError(null);
    setAnalysisError(null);

    if (!selectedFile) return;

    const looksLikePdf =
      selectedFile.type === "application/pdf" ||
      selectedFile.name.toLowerCase().endsWith(".pdf");

    if (!looksLikePdf) {
      setFile(null);
      setFileError("That file isn't a PDF. Upload a PDF export of your résumé.");
      e.target.value = "";
      return;
    }

    if (selectedFile.size > MAX_FILE_BYTES) {
      setFile(null);
      setFileError(
        `That PDF is ${(selectedFile.size / (1024 * 1024)).toFixed(1)} MB. The limit is 5 MB.`,
      );
      e.target.value = "";
      return;
    }

    setFile(selectedFile);
  };

  const analyzeResume = async () => {
    if (!file) {
      setFileError("Choose a PDF before starting the analysis.");
      return;
    }

    if (file.size > MAX_FILE_BYTES) {
      setFileError(
        `That PDF is ${(file.size / (1024 * 1024)).toFixed(1)} MB. The limit is 5 MB.`,
      );
      return;
    }

    setIsProcessing(true);
    setAnalysis(null);
    setAnalysisError(null);

    try {
      const formData = new FormData();
      formData.append("resume", file);
      formData.append("userId", getUserId());
      formData.append("jobDescription", jobDescription);

      const data = await api.upload<AnalysisRecord>(
        "/api/resumes/analyze",
        formData,
      );

      setAnalysis(normalizeAnalysis(data));
      fetchHistory();
    } catch (err) {
      console.error("AI Analysis error:", err);
      setAnalysisError(
        "The analysis didn't finish. Your PDF is still selected, so you can try again.",
      );
    } finally {
      setIsProcessing(false);
    }
  };

  const resetAnalyzer = () => {
    setFile(null);
    setAnalysis(null);
    setJobDescription("");
    setFileError(null);
    setAnalysisError(null);
    if (inputRef.current) inputRef.current.value = "";
  };

  const renderAnalysisResults = (result: NormalizedAnalysis) => {
    const score = result.matchScore;
    const scoreNote =
      score === null
        ? "This analysis didn't return a match score."
        : score >= 75
          ? "Strong overlap with the text you provided."
          : score >= 50
            ? "Partial overlap. The suggestions below show where to close the gap."
            : "Low overlap. Focus on the missing keywords and suggestions first.";

    return (
      <div className="space-y-6">
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          <Card className="gap-0 rounded-3xl border border-border bg-card shadow-[var(--shadow-card)] p-6">
            <h2 className="text-base font-semibold tracking-tight text-foreground">
              Match score
            </h2>
            <p className="mt-1 text-xs text-muted-foreground">
              {result.jobDescription
                ? "Compared with the job description you pasted."
                : "Based on the résumé text alone."}
            </p>
            <div className="mt-4 flex items-center justify-center">
              {score === null ? (
                <div className="flex size-[180px] flex-col items-center justify-center rounded-full border-8 border-border">
                  <span className="text-3xl font-semibold text-muted-foreground">
                    —
                  </span>
                  <span className="mt-1 text-[11px] font-medium uppercase tracking-[0.14em] text-muted-foreground">
                    No score
                  </span>
                </div>
              ) : (
                <ScoreGauge score={score} size={180} />
              )}
            </div>
            <p className="mt-3 text-center text-sm leading-relaxed text-muted-foreground">
              {scoreNote}
            </p>
          </Card>

          <Card className="gap-0 rounded-3xl border border-border bg-card shadow-[var(--shadow-card)] p-6 lg:col-span-2">
            <div className="flex items-center gap-2">
              <Lightbulb className="size-5 text-primary" />
              <h2 className="text-base font-semibold tracking-tight text-foreground">
                What to improve
              </h2>
            </div>
            {result.improvementSuggestions.length > 0 ? (
              <ol className="mt-4 space-y-3">
                {result.improvementSuggestions.map((item, index) => (
                  <li key={index} className="flex items-start gap-3">
                    <span className="mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full border border-border bg-secondary text-xs font-semibold text-foreground tabular-nums">
                      {index + 1}
                    </span>
                    <span className="text-sm leading-relaxed text-muted-foreground">
                      {item}
                    </span>
                  </li>
                ))}
              </ol>
            ) : (
              <p className="mt-4 text-sm leading-relaxed text-muted-foreground">
                The analysis didn&apos;t return any suggestions.
              </p>
            )}
          </Card>
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <Card className="gap-0 rounded-3xl border border-border bg-card shadow-[var(--shadow-card)] p-6">
            <div className="flex items-center gap-2">
              <Briefcase className="size-5 text-primary" />
              <h2 className="text-base font-semibold tracking-tight text-foreground">
                Suitable roles
              </h2>
            </div>
            {result.suitableRoles.length > 0 ? (
              <div className="mt-4 flex flex-wrap gap-2">
                {result.suitableRoles.map((role) => (
                  <Badge
                    key={role}
                    variant="secondary"
                    className="rounded-md px-3 py-1.5 text-sm font-medium text-foreground"
                  >
                    {role}
                  </Badge>
                ))}
              </div>
            ) : (
              <p className="mt-4 text-sm leading-relaxed text-muted-foreground">
                The analysis didn&apos;t return any role suggestions.
              </p>
            )}
          </Card>

          <Card className="gap-0 rounded-3xl border border-border bg-card shadow-[var(--shadow-card)] p-6">
            <div className="flex items-center gap-2">
              <AlertTriangle className="size-5 text-warning" />
              <h2 className="text-base font-semibold tracking-tight text-foreground">
                Missing keywords
              </h2>
            </div>
            {result.missingKeywords.length > 0 ? (
              <div className="mt-4 flex flex-wrap gap-2">
                {result.missingKeywords.map((keyword) => (
                  <Badge
                    key={keyword}
                    variant="outline"
                    className="rounded-md border-warning/40 px-2.5 py-1 text-xs font-medium text-warning"
                  >
                    {keyword}
                  </Badge>
                ))}
              </div>
            ) : (
              <p className="mt-4 text-sm leading-relaxed text-muted-foreground">
                {result.jobDescription
                  ? "No missing keywords were reported for this job description."
                  : "Paste a job description before analyzing to see missing keywords."}
              </p>
            )}
          </Card>
        </div>

        <div className="flex flex-wrap justify-center gap-2 pt-2">
          <Button variant="outline" onClick={resetAnalyzer}>
            <RefreshCw className="size-4" />
            Analyze another résumé
          </Button>
          <Button asChild variant="ghost">
            <Link href="/resume-builder">
              Edit in the builder
              <ArrowRight className="size-4" />
            </Link>
          </Button>
        </div>
      </div>
    );
  };

  const renderHistoryList = () => {
    if (historyLoading) {
      return (
        <div
          className="grid grid-cols-1 gap-4 md:grid-cols-2"
          aria-busy="true"
          aria-label="Loading analysis history"
        >
          {Array.from({ length: 4 }).map((_, index) => (
            <Card
              key={index}
              className="gap-0 rounded-3xl border border-border bg-card shadow-[var(--shadow-card)] p-5"
            >
              <div className="flex items-start justify-between">
                <Skeleton className="size-9 rounded-md" />
                <Skeleton className="h-7 w-12" />
              </div>
              <Skeleton className="mt-4 h-4 w-40" />
              <Skeleton className="mt-2 h-3 w-24" />
            </Card>
          ))}
        </div>
      );
    }

    if (historyError) {
      return (
        <Card className="gap-0 rounded-2xl border border-destructive/30 bg-card p-6">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-start gap-3">
              <AlertCircle className="mt-0.5 size-5 shrink-0 text-destructive" />
              <div>
                <h2 className="text-base font-semibold tracking-tight text-foreground">
                  Couldn&apos;t load your history
                </h2>
                <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
                  Your saved analyses are still in your account. Try loading
                  them again.
                </p>
              </div>
            </div>
            <Button
              variant="outline"
              className="shrink-0"
              onClick={() => setHistoryReloadKey((key) => key + 1)}
            >
              <RefreshCw className="size-4" />
              Retry
            </Button>
          </div>
        </Card>
      );
    }

    if (history.length === 0) {
      return (
        <Card className="gap-0 rounded-3xl border border-border bg-card shadow-[var(--shadow-card)] p-8 text-center sm:p-12">
          <span className="mx-auto flex size-12 items-center justify-center rounded-md border border-border bg-secondary text-muted-foreground">
            <History className="size-6" />
          </span>
          <h2 className="mt-5 text-lg font-semibold tracking-tight text-foreground">
            No analyses yet
          </h2>
          <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-muted-foreground">
            Upload a résumé to get a match score, missing keywords and
            improvement suggestions.
          </p>
          <Button className="mt-5" onClick={() => setActiveTab("analyze")}>
            Analyze a résumé
          </Button>
        </Card>
      );
    }

    return (
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {history.map((item, index) => (
          <button
            key={`${item.fileName}-${item.analysisDate}-${index}`}
            type="button"
            onClick={() => {
              setAnalysis(item);
              setActiveTab("analyze");
            }}
            className="group rounded-3xl border border-border bg-card shadow-[var(--shadow-card)] p-5 text-left transition-colors hover:border-foreground/25 focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50"
          >
            <div className="flex items-start justify-between gap-4">
              <span className="flex size-9 items-center justify-center rounded-md border border-border bg-secondary text-muted-foreground">
                <FileText className="size-4" />
              </span>
              <span className="text-right">
                <span className="block text-2xl font-semibold leading-none tracking-tight tabular-nums text-foreground">
                  {item.matchScore === null ? "—" : `${Math.round(item.matchScore)}%`}
                </span>
                <span className="mt-1 block text-[11px] uppercase tracking-[0.14em] text-muted-foreground">
                  Match
                </span>
              </span>
            </div>
            <h3 className="mt-4 truncate text-sm font-semibold text-foreground">
              {item.fileName || "Résumé"}
            </h3>
            <p className="mt-1 text-xs text-muted-foreground">
              {item.analysisDate
                ? new Date(item.analysisDate).toLocaleDateString(undefined, {
                    month: "short",
                    day: "numeric",
                    year: "numeric",
                  })
                : "Date not recorded"}
            </p>
            <span className="mt-3 flex items-center gap-1 text-xs font-medium text-primary opacity-0 transition-opacity group-hover:opacity-100">
              View details
              <ArrowRight className="size-3" />
            </span>
          </button>
        ))}
      </div>
    );
  };

  return (
    <div className="relative overflow-hidden">
      <AnalyzerBackground />

      <div className="relative z-10 mx-auto w-full max-w-7xl px-4 py-8 sm:px-6">
        <PageHeader
          title="Résumé analyzer"
          description="Upload a PDF to get a match score, missing keywords and suggestions. Add a job description to compare against a specific role."
        />

        {isGuest ? (
          <Card className="gap-0 rounded-3xl border border-border bg-card shadow-[var(--shadow-card)] p-6 sm:p-8">
            <div className="flex flex-col gap-5 sm:flex-row sm:items-start">
              <span className="flex size-11 shrink-0 items-center justify-center rounded-md border border-border bg-secondary text-primary">
                <ShieldCheck className="size-5" />
              </span>
              <div className="flex-1">
                <h2 className="text-lg font-semibold tracking-tight text-foreground">
                  Sign in to analyze a résumé
                </h2>
                <p className="mt-1.5 max-w-xl text-sm leading-relaxed text-muted-foreground">
                  Analyses are saved to your account so you can compare results
                  over time. Sign in to upload your first PDF.
                </p>
                <div className="mt-4 flex flex-wrap gap-2">
                  <Button asChild>
                    <Link href="/signin">Sign in</Link>
                  </Button>
                  <Button asChild variant="outline">
                    <Link href="/resume-builder">Build a résumé first</Link>
                  </Button>
                </div>
              </div>
            </div>
          </Card>
        ) : (
          <>
            <Tabs
              value={activeTab}
              onValueChange={(value) =>
                setActiveTab(value as "analyze" | "history")
              }
              className="mb-6"
            >
              <TabsList className="h-auto rounded-lg bg-muted p-1">
                <TabsTrigger value="analyze" className="h-8 px-4">
                  Analyzer
                </TabsTrigger>
                <TabsTrigger value="history" className="h-8 px-4">
                  History
                  {history.length > 0 ? (
                    <span className="ml-1 text-xs tabular-nums text-muted-foreground">
                      {history.length}
                    </span>
                  ) : null}
                </TabsTrigger>
              </TabsList>
            </Tabs>

            {activeTab === "analyze" ? (
              analysis ? (
                renderAnalysisResults(analysis)
              ) : (
                <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-5">
                  <Card className="gap-0 rounded-3xl border border-border bg-card shadow-[var(--shadow-card)] p-6 sm:p-8 lg:col-span-3">
                    <div className="space-y-1">
                      <p className="rule-label">Step 1</p>
                      <h2 className="text-lg font-semibold tracking-tight text-foreground">
                        Scan your résumé
                      </h2>
                      <p className="text-sm leading-relaxed text-muted-foreground">
                        Upload a PDF export of your résumé. We read the text,
                        not the design.
                      </p>
                    </div>

                    <label
                      htmlFor="resume-file"
                      className={`mt-5 flex cursor-pointer flex-col items-center justify-center rounded-lg border-2 border-dashed p-8 text-center transition-colors has-[:focus-visible]:ring-[3px] has-[:focus-visible]:ring-ring/50 ${
                        file
                          ? "border-success/50 bg-success/5"
                          : "border-border hover:border-foreground/30 hover:bg-secondary/50"
                      }`}
                    >
                      <Input
                        id="resume-file"
                        type="file"
                        ref={inputRef}
                        onChange={handleFileSelect}
                        className="sr-only h-px w-px p-0"
                        accept="application/pdf,.pdf"
                      />
                      <span
                        className={`flex size-12 items-center justify-center rounded-md border ${
                          file
                            ? "border-success/30 bg-success/10 text-success"
                            : "border-border bg-secondary text-muted-foreground"
                        }`}
                      >
                        {file ? (
                          <CheckCircle className="size-6" />
                        ) : (
                          <Upload className="size-6" />
                        )}
                      </span>
                      <span className="mt-4 text-sm font-medium text-foreground">
                        {file ? file.name : "Choose a PDF from your device"}
                      </span>
                      <span className="mt-1 text-xs text-muted-foreground">
                        PDF only · 5 MB maximum
                      </span>
                    </label>

                    {fileError ? (
                      <p
                        role="alert"
                        className="mt-3 flex items-start gap-2 text-sm text-destructive"
                      >
                        <AlertCircle className="mt-0.5 size-4 shrink-0" />
                        {fileError}
                      </p>
                    ) : null}

                    {analysisError ? (
                      <div
                        role="alert"
                        className="mt-4 flex flex-col gap-2 rounded-md border border-destructive/30 bg-destructive/5 p-3 sm:flex-row sm:items-center sm:justify-between"
                      >
                        <p className="text-sm text-destructive">
                          {analysisError}
                        </p>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={analyzeResume}
                          disabled={isProcessing || !file}
                          className="shrink-0"
                        >
                          <RefreshCw className="size-3.5" />
                          Retry
                        </Button>
                      </div>
                    ) : null}

                    <Button
                      onClick={analyzeResume}
                      disabled={isProcessing || !file}
                      size="lg"
                      className="mt-5 w-full"
                    >
                      {isProcessing ? (
                        <>
                          <Loader2 className="size-4 animate-spin" />
                          Analyzing…
                        </>
                      ) : (
                        <>
                          <Search className="size-4" />
                          Start analysis
                        </>
                      )}
                    </Button>

                    <p className="mt-3 text-xs leading-relaxed text-muted-foreground">
                      The PDF is sent for analysis. Only the resulting report is
                      saved to your account.
                    </p>
                  </Card>

                  <div className="space-y-6 lg:col-span-2">
                    <Card className="gap-0 rounded-3xl border border-border bg-card shadow-[var(--shadow-card)] p-6">
                      <h2 className="flex items-center gap-2 text-base font-semibold tracking-tight text-foreground">
                        <ClipboardPaste className="size-4 text-primary" />
                        Job matching
                      </h2>
                      <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                        Paste a job description to compare against. Without one,
                        you&apos;ll get a general résumé read.
                      </p>
                      <Textarea
                        className="mt-4 h-48 resize-none"
                        placeholder="Paste the job description here…"
                        value={jobDescription}
                        onChange={(e) => setJobDescription(e.target.value)}
                      />
                      <div className="mt-4 space-y-2 border-t border-border pt-4 text-xs text-muted-foreground">
                        <p className="flex items-center gap-2">
                          <FileText className="size-3.5" />
                          PDF, up to 5 MB
                        </p>
                        <p className="flex items-center gap-2">
                          <ShieldCheck className="size-3.5" />
                          Reports are saved to your account
                        </p>
                      </div>
                    </Card>
                  </div>
                </div>
              )
            ) : (
              renderHistoryList()
            )}
          </>
        )}
      </div>
    </div>
  );
}
