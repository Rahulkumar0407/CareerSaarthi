import React from "react";
import { Mail, Phone, MapPin } from "lucide-react";

export interface ResumePersonalInfo {
  full_name?: string;
  title?: string;
  email?: string;
  phone?: string;
  location?: string;
  [key: string]: unknown;
}

export interface ResumeExperienceItem {
  id?: number | string;
  title?: string;
  company?: string;
  location?: string;
  start_date?: string;
  end_date?: string;
  description?: string;
  [key: string]: unknown;
}

export interface ResumeEducationItem {
  id?: number | string;
  degree?: string;
  field?: string;
  university?: string;
  graduation_date?: string;
  [key: string]: unknown;
}

export interface ResumeProjectItem {
  id?: number | string;
  title?: string;
  description?: string;
  link?: string;
  [key: string]: unknown;
}

export interface ResumeCertificationItem {
  id?: number | string;
  name?: string;
  issuer?: string;
  date?: string;
  [key: string]: unknown;
}

export interface ResumeDisplayData {
  template?: string;
  personal_info?: ResumePersonalInfo;
  summary?: string;
  experience?: ResumeExperienceItem[];
  education?: ResumeEducationItem[];
  skills?: string[];
  projects?: ResumeProjectItem[];
  certifications?: ResumeCertificationItem[];
  [key: string]: unknown;
}

interface ResumeDisplayProps {
  resumeData?: ResumeDisplayData | null;
  template?: string;
}

interface TemplateProps {
  data: ResumeDisplayData;
  hasContent: (section: unknown) => boolean;
}

interface SectionHeaderProps {
  title: string;
  className?: string;
}

export default function ResumeDisplay({ resumeData, template = "modern" }: ResumeDisplayProps) {
  if (!resumeData) return null;

  const hasContent = (section: unknown) => {
    if (!section) return false;
    if (Array.isArray(section))
      return (
        section.length > 0 &&
        section.some((item) =>
          Object.values(item as Record<string, unknown>).some((val) => !!val),
        )
      );
    if (typeof section === "object") return Object.keys(section).length > 0;
    return true;
  };

  const data: ResumeDisplayData = {
    ...resumeData,
    personal_info: {
      full_name: resumeData.personal_info?.full_name || "Your Name",
      title: resumeData.personal_info?.title || "Professional Title",
      email: resumeData.personal_info?.email || "",
      phone: resumeData.personal_info?.phone || "",
      location: resumeData.personal_info?.location || "",
      ...resumeData.personal_info,
    },
  };

  const templates: Record<string, React.ReactNode> = {
    modern: <ModernTemplate data={data} hasContent={hasContent} />,
    classic: <ClassicTemplate data={data} hasContent={hasContent} />,
    creative: <CreativeTemplate data={data} hasContent={hasContent} />,
    minimalist: <MinimalistTemplate data={data} hasContent={hasContent} />,
    executive: <ExecutiveTemplate data={data} hasContent={hasContent} />,
    professional: <ProfessionalTemplate data={data} hasContent={hasContent} />,
  };

  return (
    <div className="h-full overflow-y-auto bg-white text-slate-900 shadow-sm print:overflow-visible print:shadow-none">
      {templates[template] || templates.modern}
    </div>
  );
}

const SectionHeader = ({ title, className = "" }: SectionHeaderProps) => (
  <h2
    className={`mb-3 border-b-2 pb-1 font-sans text-sm font-semibold uppercase tracking-wider ${className}`}
  >
    {title}
  </h2>
);

// --- 1. THE SILICON VALLEY (Modern Tech) ---
const ModernTemplate = ({ data, hasContent }: TemplateProps) => (
  <div className="flex h-full flex-col bg-white p-10 font-sans">
    <header className="mb-8 border-l-[6px] border-emerald-600 pl-6">
      <h1 className="mb-1 font-document text-4xl font-semibold tracking-tight text-slate-900">
        {data.personal_info.full_name}
      </h1>
      <p className="text-xl font-semibold uppercase tracking-wide text-emerald-700">
        {data.personal_info.title}
      </p>
      <div className="mt-4 flex flex-wrap gap-x-6 gap-y-2 text-sm font-medium text-slate-500">
        {data.personal_info.email && (
          <div className="flex items-center gap-1.5">
            <Mail size={14} className="text-emerald-600" /> {data.personal_info.email}
          </div>
        )}
        {data.personal_info.phone && (
          <div className="flex items-center gap-1.5">
            <Phone size={14} className="text-emerald-600" /> {data.personal_info.phone}
          </div>
        )}
        {data.personal_info.location && (
          <div className="flex items-center gap-1.5">
            <MapPin size={14} className="text-emerald-600" /> {data.personal_info.location}
          </div>
        )}
      </div>
    </header>

    <div className="flex-grow space-y-8 pr-2">
      {hasContent(data.summary) && (
        <section>
          <SectionHeader title="Performance Profile" className="border-slate-200 text-slate-900" />
          <p className="text-sm font-medium leading-relaxed text-slate-600">{data.summary}</p>
        </section>
      )}

      {hasContent(data.experience) && (
        <section>
          <SectionHeader title="Technical Experience" className="border-slate-200 text-slate-900" />
          <div className="space-y-6">
            {data.experience?.map((exp) => (
              <div key={exp.id}>
                <div className="mb-1 flex items-baseline justify-between">
                  <h3 className="font-document text-base font-semibold text-slate-900">{exp.title}</h3>
                  <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold uppercase tracking-wide text-emerald-700">
                    {exp.start_date} — {exp.end_date || "Present"}
                  </span>
                </div>
                <p className="mb-3 text-sm font-semibold uppercase tracking-wide text-slate-500">
                  {exp.company}
                </p>
                <p className="whitespace-pre-wrap text-sm leading-relaxed text-slate-600">
                  {exp.description}
                </p>
              </div>
            ))}
          </div>
        </section>
      )}

      <div className="grid grid-cols-2 gap-10">
        {hasContent(data.education) && (
          <section>
            <SectionHeader title="Academic" className="border-slate-200 text-slate-900" />
            <div className="space-y-4">
              {data.education?.map((edu) => (
                <div key={edu.id}>
                  <h3 className="font-document text-[15px] font-semibold text-slate-900">{edu.degree}</h3>
                  <p className="mt-1 text-sm font-semibold uppercase text-slate-500">{edu.university}</p>
                  <p className="mt-2 text-xs font-semibold uppercase tracking-wide text-emerald-700">
                    {edu.graduation_date}
                  </p>
                </div>
              ))}
            </div>
          </section>
        )}
        {hasContent(data.skills) && (
          <section>
            <SectionHeader title="Core Stack" className="border-slate-200 text-slate-900" />
            <div className="flex flex-wrap gap-2">
              {data.skills?.map((skill, i) => (
                <span
                  key={i}
                  className="rounded-md border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold uppercase tracking-wide text-slate-600"
                >
                  {skill}
                </span>
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  </div>
);

// --- 2. THE WALL STREET (Classic Finance) ---
const ClassicTemplate = ({ data, hasContent }: TemplateProps) => (
  <div className="flex h-full flex-col bg-[#fdfdfd] p-12 font-sans text-[#111]">
    <header className="mb-10 border-b border-black pb-8 text-center">
      <h1 className="mb-2 font-document text-[42px] font-semibold uppercase leading-none tracking-tight">
        {data.personal_info.full_name}
      </h1>
      <p className="mb-4 font-document text-lg italic text-slate-600">{data.personal_info.title}</p>
      <div className="flex flex-wrap justify-center gap-x-4 gap-y-1 text-xs font-semibold uppercase tracking-[0.14em] text-slate-500">
        {data.personal_info.email && <span>{data.personal_info.email}</span>}
        {data.personal_info.phone && <span>{data.personal_info.phone}</span>}
        {data.personal_info.location && <span>{data.personal_info.location}</span>}
      </div>
    </header>

    <div className="space-y-10">
      {hasContent(data.summary) && (
        <section>
          <h2 className="mb-4 text-center font-sans text-sm font-semibold uppercase tracking-[0.14em]">
            Summary
          </h2>
          <p className="mx-auto max-w-2xl text-center text-sm font-medium leading-[1.6]">{data.summary}</p>
        </section>
      )}

      {hasContent(data.experience) && (
        <section>
          <h2 className="mb-6 border-b font-sans text-sm font-semibold uppercase tracking-[0.14em]">
            Professional Experience
          </h2>
          <div className="space-y-8">
            {data.experience?.map((exp) => (
              <div key={exp.id}>
                <div className="mb-1 flex items-baseline justify-between">
                  <h3 className="font-document text-lg font-semibold">{exp.company}</h3>
                  <span className="text-xs font-semibold tracking-wide">
                    {(exp.start_date || "").toUpperCase()} —{" "}
                    {exp.end_date ? exp.end_date.toUpperCase() : "PRESENT"}
                  </span>
                </div>
                <p className="mb-3 text-sm font-medium italic text-slate-700">{exp.title}</p>
                <p className="whitespace-pre-wrap text-sm leading-relaxed text-slate-800">
                  {exp.description}
                </p>
              </div>
            ))}
          </div>
        </section>
      )}

      <div className="grid grid-cols-2 gap-12 border-t border-slate-100 pt-4">
        {hasContent(data.education) && (
          <section>
            <h2 className="mb-4 font-sans text-xs font-semibold uppercase tracking-[0.14em]">
              Academic Credentials
            </h2>
            {data.education?.map((edu) => (
              <div key={edu.id} className="mb-4">
                <p className="font-document text-[14px] font-semibold leading-tight">{edu.university}</p>
                <p className="mt-1 text-xs italic text-slate-600">{edu.degree}</p>
                <p className="mt-2 text-xs font-semibold uppercase text-slate-400">
                  {edu.graduation_date}
                </p>
              </div>
            ))}
          </section>
        )}
        {hasContent(data.skills) && (
          <section>
            <h2 className="mb-4 font-sans text-xs font-semibold uppercase tracking-[0.14em]">
              Core Competencies
            </h2>
            <div className="grid grid-cols-2 gap-x-4 gap-y-2">
              {data.skills?.map((skill, i) => (
                <div key={i} className="text-xs font-medium uppercase tracking-wide text-slate-700">
                  {skill}
                </div>
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  </div>
);

// --- 3. THE CREATIVE PULSE (Design/Bold) ---
const CreativeTemplate = ({ data, hasContent }: TemplateProps) => (
  <div className="flex h-full bg-[#fafafa] font-sans">
    {/* Sidebar */}
    <aside className="flex w-[280px] flex-col bg-slate-900 p-10 pt-16 text-white">
      <div className="mb-12">
        <h1 className="mb-2 font-document text-[32px] font-semibold uppercase leading-[1.1] text-emerald-400">
          {data.personal_info.full_name}
        </h1>
        <p className="text-sm font-semibold uppercase tracking-[0.14em] text-slate-400">
          {data.personal_info.title}
        </p>
      </div>

      <div className="space-y-10">
        <section>
          <h2 className="mb-6 text-xs font-semibold uppercase tracking-[0.14em] text-emerald-400">
            Contact Info
          </h2>
          <div className="space-y-4 text-xs font-medium text-slate-300">
            {data.personal_info.email && (
              <div className="flex items-center gap-3">
                <Mail size={14} /> {data.personal_info.email}
              </div>
            )}
            {data.personal_info.phone && (
              <div className="flex items-center gap-3">
                <Phone size={14} /> {data.personal_info.phone}
              </div>
            )}
            {data.personal_info.location && (
              <div className="flex items-center gap-3">
                <MapPin size={14} /> {data.personal_info.location}
              </div>
            )}
          </div>
        </section>

        {hasContent(data.skills) && (
          <section>
            <h2 className="mb-6 text-xs font-semibold uppercase tracking-[0.14em] text-emerald-400">
              Expertise
            </h2>
            <div className="flex flex-wrap gap-2">
              {data.skills?.map((skill, i) => (
                <span
                  key={i}
                  className="rounded-md bg-white/10 px-2.5 py-1.5 text-xs font-semibold uppercase tracking-wide"
                >
                  {skill}
                </span>
              ))}
            </div>
          </section>
        )}

        {hasContent(data.education) && (
          <section>
            <h2 className="mb-6 text-xs font-semibold uppercase tracking-[0.14em] text-emerald-400">
              Academic
            </h2>
            {data.education?.map((edu) => (
              <div key={edu.id} className="mb-6 last:mb-0">
                <p className="mb-1 text-xs font-semibold leading-tight text-white">{edu.degree}</p>
                <p className="text-xs font-semibold uppercase text-slate-400">{edu.university}</p>
              </div>
            ))}
          </section>
        )}
      </div>
    </aside>

    {/* Main Content */}
    <main className="flex flex-grow flex-col bg-white p-12">
      {hasContent(data.summary) && (
        <section className="mb-12">
          <SectionHeader title="About" className="border-slate-200 text-slate-900" />
          <p className="text-sm font-medium leading-relaxed text-slate-600">{data.summary}</p>
        </section>
      )}

      {hasContent(data.experience) && (
        <section>
          <SectionHeader title="Career Trajectory" className="border-slate-200 text-slate-900" />
          <div className="relative space-y-10 before:absolute before:bottom-0 before:left-0 before:top-4 before:ml-[5px] before:w-[2px] before:bg-slate-100">
            {data.experience?.map((exp) => (
              <div key={exp.id} className="relative pl-8">
                <div className="absolute left-0 top-1.5 size-3 rounded-full bg-emerald-600 ring-4 ring-emerald-50" />
                <div className="mb-3">
                  <h3 className="mb-1 font-document text-[17px] font-semibold leading-tight text-slate-900">
                    {exp.title}
                  </h3>
                  <div className="flex items-center justify-between text-xs font-semibold uppercase tracking-wide text-slate-500">
                    <span>{exp.company}</span>
                    <span className="text-emerald-700">
                      {exp.start_date} — {exp.end_date || "Present"}
                    </span>
                  </div>
                </div>
                <p className="whitespace-pre-wrap text-sm font-medium leading-relaxed text-slate-600">
                  {exp.description}
                </p>
              </div>
            ))}
          </div>
        </section>
      )}
    </main>
  </div>
);

// --- 4. THE MINIMALIST PRO (Clean/Whitespace) ---
const MinimalistTemplate = ({ data, hasContent }: TemplateProps) => (
  <div className="flex h-full flex-col bg-white p-16 font-sans text-slate-900">
    <header className="mb-16">
      <h1 className="mb-2 font-document text-[48px] font-semibold leading-none tracking-tight">
        {data.personal_info.full_name}
      </h1>
      <p className="text-xl font-semibold tracking-tight text-slate-500">{data.personal_info.title}</p>

      <div className="mt-8 flex gap-8 text-xs font-semibold uppercase tracking-[0.14em] text-slate-400">
        {data.personal_info.email && <div>{data.personal_info.email}</div>}
        {data.personal_info.phone && <div>{data.personal_info.phone}</div>}
        {data.personal_info.location && <div>{data.personal_info.location}</div>}
      </div>
    </header>

    <div className="max-w-2xl space-y-16">
      {hasContent(data.summary) && (
        <section>
          <p className="text-[18px] font-semibold leading-relaxed tracking-tight text-slate-800">
            {data.summary}
          </p>
        </section>
      )}

      {hasContent(data.experience) && (
        <section>
          <div className="space-y-12">
            {data.experience?.map((exp) => (
              <div key={exp.id}>
                <div className="mb-4 flex items-baseline justify-between">
                  <h3 className="font-document text-xl font-semibold">{exp.company}</h3>
                  <span className="text-xs font-semibold uppercase tracking-wide text-slate-400">
                    {exp.start_date} — {exp.end_date || "Present"}
                  </span>
                </div>
                <p className="mb-4 text-sm font-semibold uppercase tracking-wide text-slate-500">
                  {exp.title}
                </p>
                <p className="whitespace-pre-wrap text-sm font-semibold leading-relaxed text-slate-600">
                  {exp.description}
                </p>
              </div>
            ))}
          </div>
        </section>
      )}

      <div className="grid grid-cols-2 gap-20">
        {hasContent(data.skills) && (
          <section>
            <h2 className="mb-8 text-xs font-semibold uppercase tracking-[0.14em] text-slate-400">
              Capabilities
            </h2>
            <div className="flex flex-col gap-3">
              {data.skills?.map((skill, i) => (
                <div key={i} className="text-sm font-semibold text-slate-800">
                  {skill}
                </div>
              ))}
            </div>
          </section>
        )}
        {hasContent(data.education) && (
          <section>
            <h2 className="mb-8 text-xs font-semibold uppercase tracking-[0.14em] text-slate-400">
              Knowledge
            </h2>
            {data.education?.map((edu) => (
              <div key={edu.id} className="mb-6">
                <p className="mb-1 text-sm font-semibold leading-tight text-slate-800">{edu.degree}</p>
                <p className="text-xs font-semibold uppercase text-slate-400">{edu.university}</p>
              </div>
            ))}
          </section>
        )}
      </div>
    </div>
  </div>
);

// --- 5. THE EXECUTIVE SUITE (Leadership/Centric) ---
const ExecutiveTemplate = ({ data, hasContent }: TemplateProps) => (
  <div className="flex h-full flex-col border-[20px] border-white bg-[#f8f9fa] p-12 font-sans">
    <header className="mb-12 text-center">
      <h1 className="mb-4 inline-block border-b-4 border-slate-900 px-10 pb-2 font-document text-[36px] font-semibold uppercase tracking-tight text-slate-900">
        {data.personal_info.full_name}
      </h1>
      <p className="mb-6 text-xl font-semibold uppercase tracking-[0.14em] text-slate-500">
        {data.personal_info.title}
      </p>
      <div className="flex flex-wrap justify-center gap-8 text-xs font-semibold uppercase tracking-wide text-slate-500">
        {data.personal_info.email && (
          <div className="flex items-center gap-2">
            <Mail size={12} /> {data.personal_info.email}
          </div>
        )}
        {data.personal_info.phone && (
          <div className="flex items-center gap-2">
            <Phone size={12} /> {data.personal_info.phone}
          </div>
        )}
        {data.personal_info.location && (
          <div className="flex items-center gap-2">
            <MapPin size={12} /> {data.personal_info.location}
          </div>
        )}
      </div>
    </header>

    <div className="mx-auto w-full max-w-4xl space-y-12">
      {hasContent(data.summary) && (
        <section className="rounded-lg bg-white p-8 shadow-sm">
          <h2 className="mb-6 border-b pb-4 text-center text-xs font-semibold uppercase tracking-[0.14em] text-slate-500">
            Executive Brief
          </h2>
          <p className="text-center font-document text-[15px] font-medium italic leading-relaxed text-slate-700">
            {data.summary}
          </p>
        </section>
      )}

      {hasContent(data.experience) && (
        <section>
          <h2 className="mb-8 border-l-4 border-slate-900 pl-4 text-xs font-semibold uppercase tracking-[0.14em] text-slate-900">
            Career Signature
          </h2>
          <div className="space-y-12">
            {data.experience?.map((exp) => (
              <div key={exp.id} className="grid grid-cols-[200px_1fr] gap-10">
                <div className="pt-1 text-right">
                  <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-500">
                    {exp.start_date} — {exp.end_date || "PRESENT"}
                  </p>
                  <p className="text-sm font-semibold uppercase tracking-wide text-slate-900">
                    {exp.company}
                  </p>
                </div>
                <div className="rounded-lg border-r-4 border-slate-100 bg-white p-6 shadow-sm">
                  <h3 className="mb-3 font-document text-lg font-semibold leading-tight text-slate-900">
                    {exp.title}
                  </h3>
                  <p className="whitespace-pre-wrap text-sm font-medium leading-relaxed text-slate-600">
                    {exp.description}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      <div className="grid grid-cols-2 gap-10">
        {hasContent(data.education) && (
          <section>
            <h2 className="mb-6 border-l-4 border-slate-300 pl-4 text-xs font-semibold uppercase tracking-[0.14em] text-slate-900">
              Academic History
            </h2>
            {data.education?.map((edu) => (
              <div key={edu.id} className="mb-4 space-y-2 rounded-lg bg-white p-6 shadow-sm">
                <p className="font-document text-[15px] font-semibold leading-tight text-slate-900">
                  {edu.degree}
                </p>
                <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                  {edu.university}
                </p>
                <p className="mt-2 text-xs font-semibold uppercase tracking-wide text-slate-900">
                  {edu.graduation_date}
                </p>
              </div>
            ))}
          </section>
        )}
        {hasContent(data.skills) && (
          <section>
            <h2 className="mb-6 border-l-4 border-slate-300 pl-4 text-xs font-semibold uppercase tracking-[0.14em] text-slate-900">
              Core Competencies
            </h2>
            <div className="flex flex-wrap gap-2 rounded-lg bg-white p-6 shadow-sm">
              {data.skills?.map((skill, i) => (
                <span
                  key={i}
                  className="rounded-md border border-slate-100 bg-slate-50 px-3 py-1.5 text-xs font-semibold uppercase tracking-wide text-slate-700"
                >
                  {skill}
                </span>
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  </div>
);

// --- 6. THE ATS GOLD (Scanner Optimized/Universal) ---
const ProfessionalTemplate = ({ data, hasContent }: TemplateProps) => (
  <div className="flex h-full flex-col bg-white p-10 font-sans text-[13px] text-black">
    {/* Contact Info Header */}
    <header className="mb-6 space-y-1 text-center">
      <h1 className="font-document text-[28px] font-semibold uppercase tracking-tight text-black">
        {data.personal_info.full_name}
      </h1>
      <div className="flex justify-center gap-2 font-medium">
        {data.personal_info.location && <span>{data.personal_info.location} | </span>}
        {data.personal_info.phone && <span>{data.personal_info.phone} | </span>}
        {data.personal_info.email && <span className="underline">{data.personal_info.email}</span>}
      </div>
      <p className="font-semibold uppercase tracking-wide">{data.personal_info.title}</p>
    </header>

    {/* Standard Sections for ATS */}
    <div className="space-y-6">
      {hasContent(data.summary) && (
        <section>
          <h2 className="mb-2 border-b border-black font-sans text-sm font-semibold uppercase">
            Summary of Qualifications
          </h2>
          <p className="whitespace-pre-wrap leading-relaxed">{data.summary}</p>
        </section>
      )}

      {hasContent(data.skills) && (
        <section>
          <h2 className="mb-2 border-b border-black font-sans text-sm font-semibold uppercase">
            Technical Skills &amp; Expertise
          </h2>
          <div className="font-medium">
            <span className="font-semibold">Core Skills: </span>
            {data.skills?.join(", ")}
          </div>
        </section>
      )}

      {hasContent(data.experience) && (
        <section>
          <h2 className="mb-3 border-b border-black font-sans text-sm font-semibold uppercase">
            Professional Experience
          </h2>
          <div className="space-y-5">
            {data.experience?.map((exp) => (
              <div key={exp.id}>
                <div className="mb-1 flex items-baseline justify-between">
                  <div className="flex items-center gap-2">
                    <span className="text-[14px] font-semibold">{exp.company}</span>
                    <span>—</span>
                    <span className="font-semibold italic">{exp.title}</span>
                  </div>
                  <span className="font-semibold tabular-nums tracking-tight">
                    {(exp.start_date || "").toUpperCase()} –{" "}
                    {exp.end_date ? exp.end_date.toUpperCase() : "PRESENT"}
                  </span>
                </div>
                <p className="whitespace-pre-wrap font-medium leading-relaxed">{exp.description}</p>
              </div>
            ))}
          </div>
        </section>
      )}

      {hasContent(data.education) && (
        <section>
          <h2 className="mb-3 border-b border-black font-sans text-sm font-semibold uppercase">
            Academic Foundation
          </h2>
          <div className="space-y-3">
            {data.education?.map((edu) => (
              <div key={edu.id} className="flex items-baseline justify-between">
                <div className="flex items-center gap-2 italic">
                  <span className="font-semibold not-italic">{edu.university}</span>
                  <span>—</span>
                  <span>{edu.degree}</span>
                </div>
                <span className="font-semibold tabular-nums tracking-tight">
                  {(edu.graduation_date || "").toUpperCase()}
                </span>
              </div>
            ))}
          </div>
        </section>
      )}

      {hasContent(data.certifications) && (
        <section>
          <h2 className="mb-2 border-b border-black font-sans text-sm font-semibold uppercase">
            Certifications &amp; Honors
          </h2>
          <div className="flex flex-wrap gap-x-4 font-medium">
            {data.certifications?.map((cert, index) => (
              <div key={cert.id ?? cert.name ?? index}>• {cert.name}</div>
            ))}
          </div>
        </section>
      )}
    </div>
  </div>
);
