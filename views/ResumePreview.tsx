"use client";

import { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import { Printer, FileText, RefreshCw, AlertCircle } from "lucide-react";
import ResumeDisplay, {
  type ResumeDisplayData,
} from "@/components/resume_templates/ResumeDisplay";
import { PageHeader } from "@/components/page-header";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

export default function ResumePreview() {
  const [resumeData, setResumeData] = useState<ResumeDisplayData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const readPreview = useCallback(() => {
    setLoading(true);
    setError(null);
    try {
      const storedData = localStorage.getItem("resumeForPreview");
      if (!storedData) {
        setResumeData(null);
        return;
      }
      setResumeData(JSON.parse(storedData) as ResumeDisplayData);
    } catch (readError) {
      console.error("Could not read the saved preview:", readError);
      setResumeData(null);
      setError(
        "This preview couldn't be read. It may have been saved by an older version of the builder.",
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
     
    readPreview();
  }, [readPreview]);

  return (
    <div className="mx-auto w-full max-w-7xl px-4 py-8 print:p-0 sm:px-6">
      <style>{`
        @media print {
          body { background-color: white !important; -webkit-print-color-adjust: exact; }
          .no-print { display: none !important; }
          .print-container { padding: 0 !important; margin: 0 !important; max-width: none !important; }
          .print-content { box-shadow: none !important; border: none !important; border-radius: 0 !important; }
        }
      `}</style>

      <div className="no-print">
        <PageHeader
          title="Resume preview"
          description="Check the document before you print it or save it as a PDF."
          backHref="/resume-builder"
          backLabel="Back to builder"
          actions={
            <Button
              onClick={() => window.print()}
              disabled={loading || !resumeData}
              size="lg"
            >
              <Printer className="size-4" />
              Print or save PDF
            </Button>
          }
        />
      </div>

      {loading ? (
        <PreviewSkeleton />
      ) : error ? (
        <Card className="gap-0 rounded-2xl border border-destructive/30 bg-card p-6">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-start gap-3">
              <AlertCircle className="mt-0.5 size-5 shrink-0 text-destructive" />
              <div>
                <h2 className="text-base font-semibold tracking-tight text-foreground">
                  Preview unavailable
                </h2>
                <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
                  {error}
                </p>
              </div>
            </div>
            <Button variant="outline" onClick={readPreview} className="shrink-0">
              <RefreshCw className="size-4" />
              Retry
            </Button>
          </div>
        </Card>
      ) : !resumeData ? (
        <Card className="gap-0 rounded-3xl border border-border bg-card shadow-[var(--shadow-card)] p-8 text-center sm:p-12">
          <span className="mx-auto flex size-12 items-center justify-center rounded-md border border-border bg-secondary text-muted-foreground">
            <FileText className="size-6" />
          </span>
          <h2 className="mt-5 text-lg font-semibold tracking-tight text-foreground">
            No resume to preview yet
          </h2>
          <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-muted-foreground">
            Build a resume and save it, then come back here to check the layout
            and print it.
          </p>
          <Button asChild className="mt-5 self-center">
            <Link href="/resume-builder">Open the resume builder</Link>
          </Button>
        </Card>
      ) : (
        <div className="print-container">
          <div className="print-content mx-auto w-full max-w-[8.5in] overflow-hidden rounded-2xl border border-border bg-white shadow-sm">
            <ResumeDisplay
              resumeData={{
                ...resumeData,
                summary: resumeData.summary || "",
                projects: resumeData.projects || [],
                certifications: resumeData.certifications || [],
              }}
              template={resumeData.template || "modern"}
            />
          </div>
        </div>
      )}
    </div>
  );
}

function PreviewSkeleton() {
  return (
    <div
      className="mx-auto w-full max-w-[8.5in] rounded-2xl border border-border bg-white p-10"
      aria-busy="true"
      aria-label="Loading resume preview"
    >
      <Skeleton className="h-9 w-2/3" />
      <Skeleton className="mt-3 h-5 w-1/3" />
      <Skeleton className="mt-4 h-3 w-1/2" />
      <div className="mt-10 space-y-3">
        <Skeleton className="h-4 w-40" />
        <Skeleton className="h-3 w-full" />
        <Skeleton className="h-3 w-11/12" />
        <Skeleton className="h-3 w-4/5" />
      </div>
      <div className="mt-8 space-y-3">
        <Skeleton className="h-4 w-48" />
        <Skeleton className="h-3 w-full" />
        <Skeleton className="h-3 w-10/12" />
      </div>
      <div className="mt-8 grid grid-cols-2 gap-8">
        <div className="space-y-3">
          <Skeleton className="h-4 w-32" />
          <Skeleton className="h-3 w-full" />
          <Skeleton className="h-3 w-3/4" />
        </div>
        <div className="space-y-3">
          <Skeleton className="h-4 w-28" />
          <Skeleton className="h-3 w-full" />
          <Skeleton className="h-3 w-2/3" />
        </div>
      </div>
    </div>
  );
}
