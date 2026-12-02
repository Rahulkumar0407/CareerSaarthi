"use client";

import React, { useState } from "react";
import { generateAIResponse } from "../services/ai/openRouterService";
import {
  AlertCircle,
  ArrowLeft,
  BarChart3,
  Brain,
  Compass,
  FlaskConical,
  Palette,
  Sparkles,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { PageHeader } from "@/components/page-header";

interface Stream {
  icon: React.ReactElement<{ className?: string }>;
  domains: string[];
}

const streams: Record<string, Stream> = {
  "Science (Math)": {
    icon: <FlaskConical />,
    domains: ["Engineering", "Computer Science", "Data Science", "Architecture"],
  },
  "Science (Biology)": {
    icon: <Brain />,
    domains: ["Medicine", "Biotechnology", "Pharmacy", "Nursing"],
  },
  Commerce: {
    icon: <BarChart3 />,
    domains: ["Chartered Accountancy", "Business Administration", "Finance", "Marketing"],
  },
  "Arts/Humanities": {
    icon: <Palette />,
    domains: ["Law", "Journalism", "Design", "Psychology"],
  },
};

interface CareerDetails {
  role_description: string;
  market_demand_future_scope: string;
  average_starting_salary_inr: string;
  required_degrees: string[];
  top_entrance_exams: string[];
}

interface RoadmapYear {
  focus: string;
  key_activities: string[];
}

interface Roadmap {
  degree: string;
  roadmap: Record<string, RoadmapYear>;
}

export default function CareerCompass() {
  const [step, setStep] = useState("streamSelection");
  const [selectedStream, setSelectedStream] = useState<string | null>(null);
  const [selectedCareer, setSelectedCareer] = useState<string | null>(null);
  const [careerDetails, setCareerDetails] = useState<CareerDetails | null>(null);
  const [roadmap, setRoadmap] = useState<Roadmap | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleStreamSelect = (stream: string) => {
    setError(null);
    setSelectedStream(stream);
    setStep("domainSelection");
  };

  const handleCareerSelect = async (career: string) => {
    if (isLoading) return;
    setError(null);
    setSelectedCareer(career);
    setIsLoading(true);
    setStep("careerDetails");

    try {
      const prompt = `
        Provide a detailed overview for a 12th-grade student interested in a career as a "${career}". The information should be relevant to India.
        Return ONLY a valid JSON object with the following structure:
        {
          "role_description": "string",
          "market_demand_future_scope": "string",
          "average_starting_salary_inr": "string (e.g., '₹4,00,000 to ₹7,00,000 per annum')",
          "required_degrees": ["string"],
          "top_entrance_exams": ["string"]
        }`;

      const responseText = await generateAIResponse(
        prompt,
        "You are a career counseling assistant.",
        "chat",
      );
      setCareerDetails(JSON.parse(responseText) as CareerDetails);
    } catch (caught) {
      console.error("Failed to fetch career details:", caught);
      setError("We could not load those career details. Pick a domain and try again.");
      setStep("domainSelection");
    } finally {
      setIsLoading(false);
    }
  };

  const generateRoadmap = async (degree: string) => {
    if (isLoading) return;
    setError(null);
    setIsLoading(true);
    setStep("roadmapDisplay");

    try {
      const prompt = `
        Create a simple, actionable 4-year undergraduate roadmap for a student pursuing a "${degree}" in India.
        Break it down year by year. For each year, provide a short "focus" summary and a list of "key_activities".
        Return ONLY a valid JSON object with the structure:
        { "degree": "string", "roadmap": { "Year 1": { "focus": "string", "key_activities": ["string"] }, "Year 2": { ... }, "Year 3": { ... }, "Year 4": { ... } } }`;

      const responseText = await generateAIResponse(
        prompt,
        "You are a career counseling assistant.",
        "chat",
      );
      setRoadmap(JSON.parse(responseText) as Roadmap);
    } catch (caught) {
      console.error("Failed to generate roadmap:", caught);
      setError("We could not generate a roadmap for that degree. Try another one.");
      setStep("careerDetails");
    } finally {
      setIsLoading(false);
    }
  };

  const reset = () => {
    setStep("streamSelection");
    setSelectedStream(null);
    setSelectedCareer(null);
    setCareerDetails(null);
    setRoadmap(null);
    setError(null);
  };

  const goBack = () => {
    setError(null);
    if (step === "domainSelection") {
      reset();
      return;
    }
    if (step === "careerDetails") {
      setStep("domainSelection");
      return;
    }
    if (step === "roadmapDisplay") {
      setStep("careerDetails");
    }
  };

  const stepLabel =
    step === "streamSelection"
      ? "Step 1 of 3"
      : step === "domainSelection"
        ? "Step 2 of 3"
        : step === "careerDetails"
          ? "Step 3 of 3"
          : "Your plan";

  const stepTitle =
    step === "streamSelection"
      ? "Choose a stream"
      : step === "domainSelection"
        ? (selectedStream ?? "Choose a domain")
        : step === "careerDetails"
          ? (selectedCareer ?? "Career details")
          : roadmap
            ? `4-year roadmap for ${roadmap.degree}`
            : "Roadmap";

  const renderStepContent = () => {
    if (isLoading) {
      return (
        <div className="space-y-6" aria-busy="true" aria-label="Generating career overview">
          <div className="space-y-2">
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-11/12" />
            <Skeleton className="h-4 w-3/4" />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <Skeleton className="h-24 rounded-lg" />
            <Skeleton className="h-24 rounded-lg" />
          </div>

          <div className="grid gap-6 sm:grid-cols-2">
            <div className="space-y-2">
              <Skeleton className="h-3 w-28" />
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-5/6" />
              <Skeleton className="h-4 w-2/3" />
            </div>
            <div className="space-y-2">
              <Skeleton className="h-3 w-28" />
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-4/5" />
              <Skeleton className="h-4 w-3/5" />
            </div>
          </div>

          <Skeleton className="h-28 rounded-lg" />
        </div>
      );
    }

    if (step === "streamSelection") {
      return (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          {Object.entries(streams).map(([name, { icon }]) => (
            <Button
              key={name}
              type="button"
              variant="outline"
              onClick={() => handleStreamSelect(name)}
              className="h-auto flex-col gap-4 rounded-lg border-border bg-card px-6 py-8 hover:border-primary/40 hover:bg-secondary"
            >
              {React.cloneElement(icon, { className: "size-6 text-primary" })}
              <span className="text-base font-medium text-foreground">{name}</span>
            </Button>
          ))}
        </div>
      );
    }

    if (step === "domainSelection") {
      const streamData = selectedStream ? streams[selectedStream] : undefined;
      if (!streamData) return null;

      return (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {streamData.domains.map((domain) => (
            <Button
              key={domain}
              type="button"
              variant="outline"
              onClick={() => handleCareerSelect(domain)}
              className="h-auto justify-start whitespace-normal rounded-lg px-5 py-4 text-left text-sm font-medium"
            >
              {domain}
            </Button>
          ))}
        </div>
      );
    }

    if (step === "careerDetails") {
      if (!careerDetails) return null;

      return (
        <div className="space-y-6">
          <p className="text-base leading-relaxed text-foreground">
            {careerDetails.role_description}
          </p>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="rounded-2xl border border-border bg-secondary/40 p-4">
              <h3 className="rule-label">Market demand</h3>
              <p className="mt-2 text-sm leading-relaxed text-foreground">
                {careerDetails.market_demand_future_scope}
              </p>
            </div>
            <div className="rounded-2xl border border-border bg-secondary/40 p-4">
              <h3 className="rule-label">Starting salary (INR)</h3>
              <p className="mt-2 text-sm leading-relaxed text-foreground">
                {careerDetails.average_starting_salary_inr}
              </p>
            </div>
          </div>

          <div className="grid gap-6 sm:grid-cols-2">
            <div>
              <h3 className="rule-label mb-2">Required degrees</h3>
              <ul className="space-y-1.5">
                {careerDetails.required_degrees.map((degree) => (
                  <li key={degree} className="flex gap-2 text-sm text-foreground">
                    <span className="mt-[7px] size-1 shrink-0 rounded-full bg-primary" aria-hidden="true" />
                    <span>{degree}</span>
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <h3 className="rule-label mb-2">Top entrance exams</h3>
              <ul className="space-y-1.5">
                {careerDetails.top_entrance_exams.map((exam) => (
                  <li key={exam} className="flex gap-2 text-sm text-foreground">
                    <span className="mt-[7px] size-1 shrink-0 rounded-full bg-primary" aria-hidden="true" />
                    <span>{exam}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div className="rounded-2xl border border-border p-5">
            <h3 className="text-base font-semibold tracking-tight text-foreground">
              Generate a college roadmap
            </h3>
            <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
              Pick a degree to get a year-by-year plan for an undergraduate course in India.
            </p>
            <div className="mt-4 flex flex-wrap gap-2">
              {careerDetails.required_degrees.map((degree) => (
                <Button
                  key={degree}
                  type="button"
                  size="sm"
                  onClick={() => generateRoadmap(degree)}
                  className="h-auto whitespace-normal py-2"
                >
                  <Sparkles className="size-4" aria-hidden="true" />
                  Roadmap for {degree}
                </Button>
              ))}
            </div>
          </div>
        </div>
      );
    }

    if (step === "roadmapDisplay") {
      if (!roadmap) return null;

      return (
        <div className="space-y-3">
          {Object.entries(roadmap.roadmap).map(([year, yearData]) => (
            <section key={year} className="rounded-3xl border border-border bg-card shadow-[var(--shadow-card)] p-5">
              <h3 className="text-base font-semibold tracking-tight text-foreground">{year}</h3>
              <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
                {yearData.focus}
              </p>
              <ul className="mt-3 space-y-1.5">
                {yearData.key_activities.map((activity) => (
                  <li key={activity} className="flex gap-2 text-sm text-foreground">
                    <span className="mt-[7px] size-1 shrink-0 rounded-full bg-primary" aria-hidden="true" />
                    <span>{activity}</span>
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>
      );
    }

    return null;
  };

  return (
    <div className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6">
      <PageHeader
        title="Career Compass"
        description="Pick a stream, then a domain, then a degree to see what the route after class 12 can look like."
      />

      <Card className="w-full max-w-5xl gap-0 rounded-3xl border border-border bg-card shadow-[var(--shadow-card)] py-6">
        <div className="mb-6 flex flex-wrap items-end justify-between gap-3 border-b border-border px-6 pb-4">
          <div>
            <p className="rule-label">{stepLabel}</p>
            <h2 className="mt-1 text-xl font-semibold tracking-tight text-foreground">
              {stepTitle}
            </h2>
          </div>
          {step !== "streamSelection" ? (
            <Button type="button" variant="ghost" size="sm" onClick={goBack}>
              <ArrowLeft className="size-4" aria-hidden="true" />
              Back
            </Button>
          ) : null}
        </div>

        <div className="px-6">
          {error ? (
            <div className="mb-4 flex items-start gap-2 rounded-md border border-destructive/30 bg-destructive/5 px-3 py-2 text-sm text-destructive">
              <AlertCircle className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
              <p>{error}</p>
            </div>
          ) : null}

          {renderStepContent()}
        </div>
      </Card>

      <p className="mt-4 flex items-start gap-2 text-xs leading-relaxed text-muted-foreground">
        <Compass className="mt-0.5 size-3.5 shrink-0" aria-hidden="true" />
        These details are generated from your selections by a language model. Check fees,
        entrance exams, and salary figures with official sources before relying on them.
      </p>
    </div>
  );
}
