"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { api, getUserId } from "@/api/client";
import { generateAIResponse } from "@/services/ai/openRouterService";
import {
  Loader2,
  Save,
  Plus,
  Trash2,
  ArrowRight,
  ArrowLeft,
  Sparkles,
  Layout as LayoutIcon,
  User,
  FileText,
  Briefcase,
  GraduationCap,
  Code,
  CheckCircle,
  Eye,
  AlertCircle,
  X,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import ResumeDisplay from "@/components/resume_templates/ResumeDisplay";
import { PageHeader } from "@/components/page-header";
import { PageSkeleton } from "@/components/page-skeleton";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useAppUser } from "@/lib/user-context";
import type { Profile, Resume } from "@/lib/types";

const DRAFT_KEY = "careersaarthi_resume_draft";

interface PersonalInfo {
  full_name: string;
  title: string;
  email: string;
  phone: string;
  location: string;
  [key: string]: unknown;
}

interface ExperienceItem {
  id: number;
  title: string;
  company: string;
  location: string;
  start_date: string;
  end_date: string;
  description: string;
  [key: string]: unknown;
}

interface EducationItem {
  id: number;
  degree: string;
  field: string;
  university: string;
  graduation_date: string;
  [key: string]: unknown;
}

interface ProjectItem {
  id: number;
  title: string;
  description: string;
  link: string;
  [key: string]: unknown;
}

interface CertificationItem {
  id: number;
  name: string;
  issuer: string;
  date: string;
  [key: string]: unknown;
}

interface ResumeData {
  template: string;
  personal_info: PersonalInfo;
  summary: string;
  experience: ExperienceItem[];
  education: EducationItem[];
  skills: string[];
  projects: ProjectItem[];
  certifications: CertificationItem[];
  [key: string]: unknown;
}

type SectionId =
  | "Templates"
  | "Personal"
  | "Summary"
  | "Experience"
  | "Education"
  | "Skills"
  | "Projects"
  | "Finalize";

const initialResumeState: ResumeData = {
  template: "modern",
  personal_info: { full_name: "", title: "", email: "", phone: "", location: "" },
  summary: "",
  experience: [],
  education: [],
  skills: [],
  projects: [],
  certifications: [],
};

const sections: { id: SectionId; icon: LucideIcon }[] = [
  { id: "Templates", icon: LayoutIcon },
  { id: "Personal", icon: User },
  { id: "Summary", icon: FileText },
  { id: "Experience", icon: Briefcase },
  { id: "Education", icon: GraduationCap },
  { id: "Skills", icon: Code },
  { id: "Projects", icon: Sparkles },
  { id: "Finalize", icon: CheckCircle },
];

const templates = [
  {
    id: "modern",
    name: "The Silicon Valley",
    desc: "Structured and modern, with a strong name block.",
  },
  {
    id: "classic",
    name: "The Wall Street",
    desc: "Centred and formal, for finance and legal roles.",
  },
  {
    id: "creative",
    name: "The Creative Pulse",
    desc: "A dark sidebar for design and marketing work.",
  },
  {
    id: "minimalist",
    name: "The Minimalist Pro",
    desc: "Generous space and quiet typography.",
  },
  {
    id: "executive",
    name: "The Executive Suite",
    desc: "Structured sections for leadership roles.",
  },
  {
    id: "professional",
    name: "The ATS Gold",
    desc: "Plain text structure that applicant systems parse well.",
  },
];

function hasResumeContent(data: ResumeData): boolean {
  return Boolean(
    data.personal_info.full_name.trim() ||
      data.personal_info.title.trim() ||
      data.summary.trim() ||
      data.experience.length ||
      data.education.length ||
      data.skills.length,
  );
}

const ResumeEmpty = () => (
  <div className="flex h-full min-h-96 flex-col items-center justify-center gap-2 p-8 text-center">
    <FileText className="size-5 text-neutral-400" aria-hidden />
    <p className="text-sm font-medium text-neutral-700">
      Your résumé will appear here.
    </p>
    <p className="max-w-[30ch] text-xs leading-relaxed text-neutral-500">
      Start with your name under Personal, and the page fills as you type.
    </p>
  </div>
);

const TemplateBar = ({ className = "" }: { className?: string }) => (  <span className={`block h-1 rounded-sm bg-foreground/15 ${className}`} />
);

/**
 * A schematic of each template, not a screenshot: enough to tell a centred
 * header from a sidebar before spending time on the full preview.
 */
function TemplateThumb({ id }: { id: string }) {
  if (id === "creative") {
    return (
      <div
        aria-hidden="true"
        className="mb-3 flex aspect-[4/3] w-full overflow-hidden rounded-md border border-border bg-background"
      >
        <div className="flex w-1/3 flex-col gap-1.5 bg-foreground/85 p-2">
          <span className="block h-1.5 w-4/5 rounded-sm bg-background/80" />
          <span className="block h-1 w-3/5 rounded-sm bg-background/40" />
          <span className="block h-1 w-4/5 rounded-sm bg-background/40" />
          <span className="block h-1 w-2/3 rounded-sm bg-background/40" />
          <span className="mt-auto block h-1 w-1/2 rounded-sm bg-background/40" />
        </div>
        <div className="flex-1 space-y-1.5 p-2">
          <span className="block h-1.5 w-1/2 rounded-sm bg-foreground/25" />
          <TemplateBar />
          <TemplateBar className="w-11/12" />
          <span className="mt-2 block h-1 w-1/3 rounded-sm bg-foreground/25" />
          <TemplateBar />
          <TemplateBar className="w-4/5" />
        </div>
      </div>
    );
  }

  const centred = id === "classic";
  const airy = id === "minimalist";
  const plain = id === "professional";

  return (
    <div
      aria-hidden="true"
      className={`mb-3 flex aspect-[4/3] w-full flex-col rounded-md border border-border bg-background p-2.5 ${
        airy ? "gap-2.5" : "gap-1.5"
      }`}
    >
      <div className={centred ? "flex flex-col items-center gap-1" : "space-y-1"}>
        <TemplateBar className={`${centred ? "w-1/2" : "w-2/5"} h-1.5 bg-foreground/25`} />
        <TemplateBar className={`${centred ? "w-1/4" : "w-1/5"} bg-foreground/10`} />
      </div>
      <div className="h-px w-full bg-border" />
      <TemplateBar className="w-1/4 bg-foreground/25" />
      {id === "executive" ? (
        <div className="grid grid-cols-2 gap-2">
          <div className="space-y-1">
            <TemplateBar />
            <TemplateBar className="w-5/6" />
            <TemplateBar className="w-4/5" />
          </div>
          <div className="space-y-1">
            <TemplateBar />
            <TemplateBar className="w-3/4" />
            <TemplateBar className="w-5/6" />
          </div>
        </div>
      ) : (
        <div className={airy ? "space-y-2" : "space-y-1"}>
          <TemplateBar />
          <TemplateBar className="w-11/12" />
          {plain || !airy ? <TemplateBar className="w-5/6" /> : null}
        </div>
      )}
      <TemplateBar className="w-1/5 bg-foreground/25" />
      <div className={airy ? "space-y-2" : "space-y-1"}>
        <TemplateBar />
        <TemplateBar className="w-4/5" />
      </div>
    </div>
  );
}

const fieldLabelClass =
  "text-[11px] font-semibold uppercase leading-none tracking-[0.14em] text-muted-foreground";

interface FormInputProps {
  id: string;
  placeholder?: string;
  value?: string;
  onChange: React.ChangeEventHandler<HTMLInputElement>;
  type?: string;
  label?: string;
}

const FormInput = ({
  id,
  placeholder,
  value,
  onChange,
  type = "text",
  label,
}: FormInputProps) => (
  <div className="space-y-1.5">
    {label && (
      <Label htmlFor={id} className={fieldLabelClass}>
        {label}
      </Label>
    )}
    <Input
      id={id}
      type={type}
      placeholder={placeholder}
      value={value}
      onChange={onChange}
      className="w-full"
    />
  </div>
);

interface FormTextareaProps {
  id?: string;
  placeholder?: string;
  value?: string;
  onChange: React.ChangeEventHandler<HTMLTextAreaElement>;
  rows?: number;
  label?: string;
}

const FormTextarea = ({
  id,
  placeholder,
  value,
  onChange,
  rows = 4,
  label,
}: FormTextareaProps) => (
  <div className="space-y-1.5">
    {label && (
      <Label htmlFor={id} className={fieldLabelClass}>
        {label}
      </Label>
    )}
    <Textarea
      id={id}
      placeholder={placeholder}
      value={value}
      onChange={onChange}
      rows={rows}
      className="w-full resize-none"
    />
  </div>
);

const parseSkills = (value: string) =>
  value
    .split(",")
    .map((skill) => skill.trim())
    .filter(Boolean);

export default function ResumeBuilder() {
  const { profile, user } = useAppUser() as {
    profile: Profile | null;
    user: { id?: string } | null;
  };
  const isGuest = !user;
  const [resumeData, setResumeData] = useState<ResumeData>(initialResumeState);
  const [activeSection, setActiveSection] = useState<SectionId>("Templates");
  const [isSaving, setIsSaving] = useState(false);
  const [isGeneratingBulletsFor, setIsGeneratingBulletsFor] = useState<
    number | null
  >(null);
  const [isHydrated, setIsHydrated] = useState(false);
  const [isDraftRestored, setIsDraftRestored] = useState(false);
  const [lastSavedAt, setLastSavedAt] = useState<Date | null>(null);
  const [draftSaveError, setDraftSaveError] = useState(false);
  const [aiError, setAiError] = useState<{
    index: number;
    message: string;
  } | null>(null);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [skillsText, setSkillsText] = useState("");
  const [previewOpen, setPreviewOpen] = useState(false);
  const router = useRouter();

  // Restore a local draft before profile data is merged in.
  useEffect(() => {
    try {
      const storedDraft = localStorage.getItem(DRAFT_KEY);
      if (storedDraft) {
        const parsed = JSON.parse(storedDraft) as Partial<ResumeData>;
        const restored: ResumeData = {
          ...initialResumeState,
          ...parsed,
          personal_info: {
            ...initialResumeState.personal_info,
            ...(parsed.personal_info || {}),
          },
          experience: Array.isArray(parsed.experience) ? parsed.experience : [],
          education: Array.isArray(parsed.education) ? parsed.education : [],
          skills: Array.isArray(parsed.skills) ? parsed.skills : [],
          projects: Array.isArray(parsed.projects) ? parsed.projects : [],
          certifications: Array.isArray(parsed.certifications)
            ? parsed.certifications
            : [],
        };
         
        setResumeData(restored);
        setIsDraftRestored(true);
         
      }
    } catch (error) {
      console.error("Could not restore the local résumé draft:", error);
    } finally {
      setIsHydrated(true);
    }
  }, []);

  // Fill empty fields from the profile, never overwriting draft text.
  useEffect(() => {
    if (!profile || !isHydrated) return;

     
    setResumeData((prev) => ({
      ...prev,
      personal_info: {
        ...prev.personal_info,
        full_name: prev.personal_info.full_name || profile.full_name || "",
        email: prev.personal_info.email || profile.email || "",
        phone: prev.personal_info.phone || profile.phone || "",
        location: prev.personal_info.location || profile.location || "",
        title: prev.personal_info.title || String(profile.current_role || ""),
      },
      skills: prev.skills.length > 0 ? prev.skills : profile.skills || [],
      certifications:
        prev.certifications.length > 0
          ? prev.certifications
          : (profile.certifications || []).map((cert, index) => ({
              id: index,
              name: cert,
              issuer: "",
              date: "",
            })),
    }));
  }, [profile, isHydrated]);

  // Autosave locally so a refresh never loses the draft.
  useEffect(() => {
    if (!isHydrated) return;

    const timer = setTimeout(() => {
      try {
        localStorage.setItem(DRAFT_KEY, JSON.stringify(resumeData));
        setLastSavedAt(new Date());
        setDraftSaveError(false);
      } catch (error) {
        console.error("Could not save the local résumé draft:", error);
        setDraftSaveError(true);
      }
    }, 500);

    return () => clearTimeout(timer);
  }, [resumeData, isHydrated]);

  // Keep the skills textarea in sync when skills change from elsewhere
  // (draft restore or profile prefill) without eating typed spaces.
  useEffect(() => {
     
    setSkillsText((previous) => {
      const previousNormalized = parseSkills(previous).join(", ");
      const nextNormalized = (resumeData.skills || [])
        .map((skill) => skill.trim())
        .filter(Boolean)
        .join(", ");
      return previousNormalized === nextNormalized ? previous : nextNormalized;
    });
  }, [resumeData.skills]);

  const handleNestedChange = (e: React.ChangeEvent<HTMLInputElement>) =>
    setResumeData((prev) => ({
      ...prev,
      personal_info: { ...prev.personal_info, [e.target.id]: e.target.value },
    }));

  const handleItemChange = <S extends "experience" | "education" | "projects">(
    index: number,
    section: S,
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>,
  ) => {
    setResumeData((prev) => {
      const list = [...prev[section]];
      (list[index] as Record<string, unknown>)[e.target.id] = e.target.value;
      return { ...prev, [section]: list } as ResumeData;
    });
  };

  const addItem = (section: "experience" | "education" | "projects") => {
    let newItem: ExperienceItem | EducationItem | ProjectItem;
    if (section === "experience")
      newItem = {
        id: Date.now(),
        title: "",
        company: "",
        location: "",
        start_date: "",
        end_date: "",
        description: "",
      };
    else if (section === "education")
      newItem = {
        id: Date.now(),
        degree: "",
        field: "",
        university: "",
        graduation_date: "",
      };
    else newItem = { id: Date.now(), title: "", description: "", link: "" };

    setResumeData(
      (prev) =>
        ({
          ...prev,
          [section]: [...(prev[section] || []), newItem],
        }) as ResumeData,
    );
  };

  const removeItem = (
    section: "experience" | "education" | "projects",
    index: number,
  ) => {
    setAiError(null);
    setResumeData(
      (prev) =>
        ({
          ...prev,
          [section]: prev[section].filter((_, i) => i !== index),
        }) as ResumeData,
    );
  };

  const handleGenerateSuggestions = async (index: number) => {
    const experienceItem = resumeData.experience[index];
    if (!experienceItem.title.trim()) {
      setAiError({
        index,
        message: "Add a job title first, then generate bullet suggestions.",
      });
      return;
    }

    setAiError(null);
    setIsGeneratingBulletsFor(index);
    try {
      const skillsContext = profile?.skills?.length
        ? `The candidate's stated skills include: ${profile.skills.join(", ")}. Weave in relevant ones where truthful.`
        : "";
      const prompt = `You are a professional resume writer. Based on the job title "${experienceItem.title}" and the company "${experienceItem.company}", generate 3-4 concise, action-oriented bullet points that highlight key achievements. Use the STAR method. ${skillsContext} Return ONLY a valid JSON object: { "bullet_points": ["string"] }`;

      const responseText = await generateAIResponse(
        prompt,
        "You are a professional resume writer.",
        "resume",
      );
      const result = (
        typeof responseText === "string" ? JSON.parse(responseText) : responseText
      ) as { bullet_points?: string[] };

      if (result.bullet_points && result.bullet_points.length > 0) {
        const bullets = result.bullet_points.map((bullet) => `- ${bullet}`).join("\n");
        setResumeData((prev) => {
          const list = [...prev.experience];
          if (!list[index]) return prev;
          list[index] = {
            ...list[index],
            description: bullets,
          };
          return { ...prev, experience: list };
        });
      } else {
        setAiError({
          index,
          message:
            "The assistant returned no suggestions. Your text is unchanged. Try again.",
        });
      }
    } catch (error) {
      console.error("Error generating suggestions:", error);
      setAiError({
        index,
        message:
          "Couldn't reach the assistant. Your text is unchanged. Try again.",
      });
    } finally {
      setIsGeneratingBulletsFor(null);
    }
  };

  const handleSaveAndPreview = async () => {
    setSaveError(null);
    const title = resumeData.personal_info.full_name
      ? `${resumeData.personal_info.full_name}'s Résumé`
      : "My Résumé";

    if (isGuest) {
      try {
        localStorage.setItem(
          "resumeForPreview",
          JSON.stringify({
            ...resumeData,
            title,
            createdAt: new Date().toISOString(),
          }),
        );
        router.push("/resume-preview");
      } catch (error) {
        console.error("Could not open the local preview:", error);
        setSaveError(
          "This browser wouldn't store the preview. Sign in to save the résumé to your account instead.",
        );
      }
      return;
    }

    setIsSaving(true);
    try {
      const userId = getUserId();
      const data = await api.post<Resume>("/api/resumes", {
        ...resumeData,
        userId,
        title,
      });
      localStorage.setItem("resumeForPreview", JSON.stringify(data));
      router.push("/resume-preview");
    } catch (error) {
      console.error("Save error:", error);
      setSaveError(
        "We couldn't save this résumé to your account. Your draft is still saved in this browser.",
      );
    } finally {
      setIsSaving(false);
    }
  };

  const navigateSection = (direction: "next" | "prev") => {
    const sectionIds = sections.map((s) => s.id);
    const currentIndex = sectionIds.indexOf(activeSection);
    const newIndex = direction === "next" ? currentIndex + 1 : currentIndex - 1;
    if (newIndex >= 0 && newIndex < sections.length) {
      setActiveSection(sectionIds[newIndex]);
    }
  };

  const renderSection = () => {
    switch (activeSection) {
      case "Templates":
        return (
          <div className="space-y-5">
            <div>
              <h3 className="text-lg font-semibold tracking-tight text-foreground">
                Choose a template
              </h3>
              <p className="mt-1 text-sm text-muted-foreground">
                Every template uses the same content. You can change this later.
              </p>
            </div>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {templates.map((template) => {
                const selected = resumeData.template === template.id;
                return (
                  <button
                    key={template.id}
                    type="button"
                    onClick={() =>
                      setResumeData((prev) => ({
                        ...prev,
                        template: template.id,
                      }))
                    }
                    aria-pressed={selected}
                    className={`rounded-lg border p-4 text-left transition-colors focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50 ${
                      selected
                        ? "border-primary bg-primary/5"
                        : "border-border bg-card hover:border-foreground/25"
                    }`}
                  >
                    <TemplateThumb id={template.id} />
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-sm font-semibold text-foreground">
                        {template.name}
                      </span>
                      {selected ? (
                        <CheckCircle className="size-4 shrink-0 text-primary" />
                      ) : null}
                    </div>
                    <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                      {template.desc}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>
        );
      case "Personal":
        return (
          <div className="space-y-5">
            <h3 className="text-lg font-semibold tracking-tight text-foreground">
              Personal details
            </h3>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <FormInput
                label="Full name"
                id="full_name"
                placeholder="Your name"
                value={resumeData.personal_info.full_name}
                onChange={handleNestedChange}
              />
              <FormInput
                label="Professional title"
                id="title"
                placeholder="Senior product designer"
                value={resumeData.personal_info.title}
                onChange={handleNestedChange}
              />
              <FormInput
                label="Email address"
                id="email"
                placeholder="you@example.com"
                value={resumeData.personal_info.email}
                onChange={handleNestedChange}
              />
              <FormInput
                label="Phone number"
                id="phone"
                placeholder="+91 00000 00000"
                value={resumeData.personal_info.phone}
                onChange={handleNestedChange}
              />
              <div className="sm:col-span-2">
                <FormInput
                  label="Location"
                  id="location"
                  placeholder="City, country"
                  value={resumeData.personal_info.location}
                  onChange={handleNestedChange}
                />
              </div>
            </div>
          </div>
        );
      case "Summary":
        return (
          <div className="space-y-5">
            <div>
              <h3 className="text-lg font-semibold tracking-tight text-foreground">
                Professional summary
              </h3>
              <p className="mt-1 text-sm text-muted-foreground">
                Two or three sentences on what you do and the results you
                deliver.
              </p>
            </div>
            <FormTextarea
              label="Summary"
              placeholder="Results-oriented professional with 5+ years of experience…"
              value={resumeData.summary}
              onChange={(e) =>
                setResumeData((prev) => ({ ...prev, summary: e.target.value }))
              }
              rows={8}
            />
          </div>
        );
      case "Experience":
        return (
          <div className="space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h3 className="text-lg font-semibold tracking-tight text-foreground">
                  Work experience
                </h3>
                <p className="mt-1 text-sm text-muted-foreground">
                  Add roles in reverse chronological order.
                </p>
              </div>
              <Button
                variant="secondary"
                size="sm"
                onClick={() => addItem("experience")}
              >
                <Plus className="size-4" />
                Add role
              </Button>
            </div>

            {resumeData.experience.length === 0 ? (
              <div className="rounded-lg border border-dashed border-border p-6 text-center">
                <p className="text-sm text-muted-foreground">
                  No roles yet. Add your first role to start the résumé.
                </p>
              </div>
            ) : null}

            <div className="space-y-4">
              {resumeData.experience.map((exp, index) => (
                <div
                  key={exp.id}
                  className="relative space-y-4 rounded-2xl border border-border bg-secondary/40 p-4"
                >
                  <div className="flex items-center justify-between gap-2">
                    <p className="rule-label">Role {index + 1}</p>
                    <Button
                      variant="ghost"
                      size="icon-sm"
                      onClick={() => removeItem("experience", index)}
                      aria-label={`Remove role ${index + 1}`}
                      className="text-muted-foreground hover:text-destructive"
                    >
                      <Trash2 className="size-4" />
                    </Button>
                  </div>
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <FormInput
                      label="Job title"
                      id="title"
                      placeholder="Software engineer"
                      value={exp.title}
                      onChange={(e) => handleItemChange(index, "experience", e)}
                    />
                    <FormInput
                      label="Company"
                      id="company"
                      placeholder="Acme Inc."
                      value={exp.company}
                      onChange={(e) => handleItemChange(index, "experience", e)}
                    />
                    <FormInput
                      label="Start date"
                      id="start_date"
                      placeholder="Jan 2020"
                      value={exp.start_date}
                      onChange={(e) => handleItemChange(index, "experience", e)}
                    />
                    <FormInput
                      label="End date"
                      id="end_date"
                      placeholder="Present"
                      value={exp.end_date}
                      onChange={(e) => handleItemChange(index, "experience", e)}
                    />
                  </div>
                  <FormTextarea
                    label="Description"
                    id="description"
                    placeholder="Highlighted achievements…"
                    value={exp.description}
                    onChange={(e) => handleItemChange(index, "experience", e)}
                    rows={4}
                  />
                  <div className="flex flex-wrap items-center gap-3">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleGenerateSuggestions(index)}
                      disabled={isGeneratingBulletsFor !== null}
                    >
                      {isGeneratingBulletsFor === index ? (
                        <Loader2 className="size-3.5 animate-spin" />
                      ) : (
                        <Sparkles className="size-3.5" />
                      )}
                      AI rewrite
                    </Button>
                    <p className="text-xs text-muted-foreground">
                      Replaces this description with three or four generated
                      bullets.
                    </p>
                  </div>
                  {aiError?.index === index ? (
                    <p
                      role="alert"
                      className="flex items-start gap-2 text-sm text-destructive"
                    >
                      <AlertCircle className="mt-0.5 size-4 shrink-0" />
                      {aiError.message}
                    </p>
                  ) : null}
                </div>
              ))}
            </div>
          </div>
        );
      case "Education":
        return (
          <div className="space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h3 className="text-lg font-semibold tracking-tight text-foreground">
                  Education
                </h3>
                <p className="mt-1 text-sm text-muted-foreground">
                  Degrees, institutions and graduation dates.
                </p>
              </div>
              <Button
                variant="secondary"
                size="sm"
                onClick={() => addItem("education")}
              >
                <Plus className="size-4" />
                Add education
              </Button>
            </div>

            {resumeData.education.length === 0 ? (
              <div className="rounded-lg border border-dashed border-border p-6 text-center">
                <p className="text-sm text-muted-foreground">
                  No education yet. Add a degree to complete this section.
                </p>
              </div>
            ) : null}

            <div className="space-y-4">
              {resumeData.education.map((edu, index) => (
                <div
                  key={edu.id}
                  className="relative space-y-4 rounded-2xl border border-border bg-secondary/40 p-4"
                >
                  <div className="flex items-center justify-between gap-2">
                    <p className="rule-label">Education {index + 1}</p>
                    <Button
                      variant="ghost"
                      size="icon-sm"
                      onClick={() => removeItem("education", index)}
                      aria-label={`Remove education ${index + 1}`}
                      className="text-muted-foreground hover:text-destructive"
                    >
                      <Trash2 className="size-4" />
                    </Button>
                  </div>
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <FormInput
                      label="Degree"
                      id="degree"
                      placeholder="B.S. computer science"
                      value={edu.degree}
                      onChange={(e) => handleItemChange(index, "education", e)}
                    />
                    <FormInput
                      label="University"
                      id="university"
                      placeholder="University name"
                      value={edu.university}
                      onChange={(e) => handleItemChange(index, "education", e)}
                    />
                    <div className="sm:col-span-2">
                      <FormInput
                        label="Graduation date"
                        id="graduation_date"
                        placeholder="May 2022"
                        value={edu.graduation_date}
                        onChange={(e) => handleItemChange(index, "education", e)}
                      />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        );
      case "Skills":
        return (
          <div className="space-y-5">
            <div>
              <h3 className="text-lg font-semibold tracking-tight text-foreground">
                Skills and expertise
              </h3>
              <p className="mt-1 text-sm text-muted-foreground">
                Separate skills with commas.
              </p>
            </div>
            <FormTextarea
              label="Skills (comma separated)"
              value={skillsText}
              onChange={(e) => {
                setSkillsText(e.target.value);
                setResumeData((prev) => ({
                  ...prev,
                  skills: parseSkills(e.target.value),
                }));
              }}
              placeholder="React, Node.js, TypeScript, UI design, project management"
              rows={8}
            />
          </div>
        );
      case "Projects":
        return (
          <div className="space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h3 className="text-lg font-semibold tracking-tight text-foreground">
                  Projects
                </h3>
                <p className="mt-1 text-sm text-muted-foreground">
                  Optional, but useful when experience is still growing.
                </p>
              </div>
              <Button
                variant="secondary"
                size="sm"
                onClick={() => addItem("projects")}
              >
                <Plus className="size-4" />
                Add project
              </Button>
            </div>

            {resumeData.projects.length === 0 ? (
              <div className="rounded-lg border border-dashed border-border p-6 text-center">
                <p className="text-sm text-muted-foreground">
                  No projects yet. Add one if it shows work you want to be
                  considered for.
                </p>
              </div>
            ) : null}

            <div className="space-y-4">
              {resumeData.projects.map((project, index) => (
                <div
                  key={project.id}
                  className="relative space-y-4 rounded-2xl border border-border bg-secondary/40 p-4"
                >
                  <div className="flex items-center justify-between gap-2">
                    <p className="rule-label">Project {index + 1}</p>
                    <Button
                      variant="ghost"
                      size="icon-sm"
                      onClick={() => removeItem("projects", index)}
                      aria-label={`Remove project ${index + 1}`}
                      className="text-muted-foreground hover:text-destructive"
                    >
                      <Trash2 className="size-4" />
                    </Button>
                  </div>
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <FormInput
                      label="Project title"
                      id="title"
                      placeholder="E-commerce platform"
                      value={project.title}
                      onChange={(e) => handleItemChange(index, "projects", e)}
                    />
                    <FormInput
                      label="Link"
                      id="link"
                      placeholder="github.com/you/project"
                      value={project.link}
                      onChange={(e) => handleItemChange(index, "projects", e)}
                    />
                    <div className="sm:col-span-2">
                      <FormTextarea
                        label="Description"
                        id="description"
                        placeholder="A full-stack application built with…"
                        value={project.description}
                        onChange={(e) =>
                          handleItemChange(index, "projects", e)
                        }
                        rows={3}
                      />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        );
      case "Finalize":
        return (
          <div className="space-y-5 py-6 text-center">
            <span className="mx-auto flex size-12 items-center justify-center rounded-md border border-border bg-secondary text-primary">
              <Save className="size-6" />
            </span>
            <div>
              <h3 className="text-xl font-semibold tracking-tight text-foreground">
                Ready to preview
              </h3>
              <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-muted-foreground">
                Save the résumé to your account and open the print-ready
                preview. Your draft is already kept in this browser.
              </p>
            </div>

            {saveError ? (
              <p
                role="alert"
                className="mx-auto flex max-w-md items-start gap-2 rounded-md border border-destructive/30 bg-destructive/5 p-3 text-left text-sm text-destructive"
              >
                <AlertCircle className="mt-0.5 size-4 shrink-0" />
                {saveError}
              </p>
            ) : null}

            <div className="flex flex-col items-center gap-3">
              <Button
                size="lg"
                onClick={handleSaveAndPreview}
                disabled={isSaving}
              >
                {isSaving ? (
                  <>
                    <Loader2 className="size-4 animate-spin" />
                    Saving…
                  </>
                ) : (
                  <>
                    <Save className="size-4" />
                    {isGuest ? "Open preview" : "Save and preview"}
                  </>
                )}
              </Button>
              <Button variant="ghost" size="sm" onClick={() => setPreviewOpen(true)}>
                <Eye className="size-4" />
                Preview without saving
              </Button>
              {isGuest ? (
                <p className="text-xs text-muted-foreground">
                  You&apos;re a guest. The preview works, but{" "}
                  <Link href="/signin" className="underline underline-offset-4">
                    sign in
                  </Link>{" "}
                  to save this résumé to an account.
                </p>
              ) : null}
            </div>
          </div>
        );
      default:
        return null;
    }
  };

  const activeIndex = sections.findIndex((s) => s.id === activeSection);
  const savedLabel = lastSavedAt
    ? `Saved locally at ${lastSavedAt.toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit",
      })}`
    : "Draft saves automatically";

  if (!isHydrated) {
    return <PageSkeleton variant="form" />;
  }

  return (
    <div className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6">
      <PageHeader
        title="Résumé builder"
        description="Build one résumé from your profile, then check it against a job description in the analyzer."
        actions={
          <>
            <span className="hidden items-center gap-1.5 text-xs text-muted-foreground sm:inline-flex">
              {draftSaveError ? (
                <AlertCircle className="size-3.5 text-warning" />
              ) : (
                <CheckCircle className="size-3.5 text-success" />
              )}
              {draftSaveError ? "Draft not saved locally" : savedLabel}
            </span>
            <Button
              variant="outline"
              onClick={() => setPreviewOpen(true)}
              className="lg:hidden"
            >
              <Eye className="size-4" />
              Preview
            </Button>
          </>
        }
      />

      {draftSaveError ? (
        <div
          role="alert"
          className="mb-6 flex items-start gap-2 rounded-md border border-warning/40 bg-card px-4 py-3 text-sm text-muted-foreground"
        >
          <AlertCircle className="mt-0.5 size-4 shrink-0 text-warning" />
          <p className="flex-1">
            This browser couldn&apos;t save a local draft. Keep this tab open, or
            sign in and save the résumé to your account.
          </p>
        </div>
      ) : null}

      {isGuest ? (
        <Card className="mb-6 gap-0 rounded-2xl border border-warning/40 bg-card p-4">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-sm text-muted-foreground">
              You&apos;re working as a guest. Your draft is saved in this
              browser. Sign in to save it to your account.
            </p>
            <Button asChild variant="outline" size="sm" className="shrink-0">
              <Link href="/signin">Sign in</Link>
            </Button>
          </div>
        </Card>
      ) : isDraftRestored ? (
        <div className="mb-6 flex flex-wrap items-center justify-between gap-2 rounded-md border border-border bg-card px-4 py-2.5 text-sm text-muted-foreground">
          <span>Restored the draft saved in this browser.</span>
          <div className="flex items-center gap-1">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => {
                localStorage.removeItem(DRAFT_KEY);
                setResumeData(initialResumeState);
                setSkillsText("");
                setIsDraftRestored(false);
              }}
            >
              Start blank
            </Button>
            <Button
              variant="ghost"
              size="icon-xs"
              onClick={() => setIsDraftRestored(false)}
              aria-label="Dismiss restored draft notice"
            >
              <X className="size-3.5" />
            </Button>
          </div>
        </div>
      ) : null}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1fr)_440px] xl:grid-cols-[minmax(0,1fr)_560px]">
        <div>
          <p className="rule-label mb-2">
            Step {activeIndex + 1} of {sections.length}
          </p>
          <nav
            aria-label="Résumé sections"
            className="no-scrollbar -mx-4 mb-4 flex gap-1 overflow-x-auto px-4 pb-1 sm:mx-0 sm:px-0 min-[980px]:flex-wrap min-[980px]:overflow-visible min-[980px]:pb-0"
          >
            {sections.map((section) => (
              <Button
                key={section.id}
                variant={activeSection === section.id ? "secondary" : "ghost"}
                size="sm"
                onClick={() => setActiveSection(section.id)}
                className="shrink-0 px-2"
              >
                <section.icon className="size-3.5" />
                {section.id}
              </Button>
            ))}
          </nav>

          <Card className="gap-0 rounded-3xl border border-border bg-card shadow-[var(--shadow-card)] p-5 sm:p-6">
            {renderSection()}
          </Card>

          <div className="mt-4 flex items-center justify-between gap-3 rounded-3xl border border-border bg-card shadow-[var(--shadow-card)] p-3">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => navigateSection("prev")}
              disabled={activeIndex === 0}
            >
              <ArrowLeft className="size-4" />
              Back
            </Button>

            <div className="hidden gap-1 sm:flex" aria-hidden="true">
              {sections.map((section) => (
                <span
                  key={section.id}
                  className={`h-1.5 rounded-full transition-all ${
                    activeSection === section.id
                      ? "w-4 bg-primary"
                      : "w-1.5 bg-border"
                  }`}
                />
              ))}
            </div>

            <Button
              size="sm"
              onClick={() => navigateSection("next")}
              disabled={activeSection === "Finalize"}
            >
              Continue
              <ArrowRight className="size-4" />
            </Button>
          </div>
        </div>

        <aside className="hidden lg:block">
          <div className="sticky top-20">
            <div className="mb-3 flex items-center justify-between">
              <p className="rule-label">Live preview</p>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setPreviewOpen(true)}
              >
                <Eye className="size-3.5" />
                Expand
              </Button>
            </div>
            <div className="h-[calc(100vh-9rem)] overflow-hidden rounded-2xl border border-border bg-white">
              <div className="h-full overflow-y-auto">
                {hasResumeContent(resumeData) ? (
                  <ResumeDisplay
                    resumeData={resumeData}
                    template={resumeData.template}
                  />
                ) : (
                  <ResumeEmpty />
                )}
              </div>
            </div>
          </div>
        </aside>
      </div>

      <Dialog open={previewOpen} onOpenChange={setPreviewOpen}>
        <DialogContent className="grid h-[90vh] max-h-[90vh] w-[calc(100%-1rem)] max-w-[calc(100%-1rem)] grid-rows-[auto_minmax(0,1fr)] gap-0 p-0 sm:max-w-4xl">
          <DialogHeader className="border-b border-border px-5 py-4">
            <DialogTitle className="text-base">Résumé preview</DialogTitle>
          </DialogHeader>
          <div className="flex-1 overflow-y-auto bg-secondary p-3 sm:p-5">
            <div className="mx-auto max-w-[8.5in] rounded-2xl border border-border bg-white shadow-sm">
              {hasResumeContent(resumeData) ? (
                <ResumeDisplay
                  resumeData={resumeData}
                  template={resumeData.template}
                />
              ) : (
                <ResumeEmpty />
              )}
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
