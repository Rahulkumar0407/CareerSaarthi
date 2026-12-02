"use client";

import { Geist, Inter } from "next/font/google";
import Link from "next/link";
import {
  ArrowRight,
  Briefcase,
  Compass,
  FileSearch,
  FileText,
  Linkedin,
  Mic,
  Sparkles,
} from "lucide-react";

const geist = Geist({ subsets: ["latin"], variable: "--font-geist" });
const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });

const heroCards = [
  {
    title: "Build a resume",
    description: "Six templates, live preview, print or PDF.",
    href: "/resume-builder",
    icon: FileText,
  },
  {
    title: "Analyze a resume",
    description: "Match score against a real job description.",
    href: "/resume-analyzer",
    icon: FileSearch,
  },
  {
    title: "Practice interviews",
    description: "Voice or code, follow-ups, scored feedback.",
    href: "/interview-prep",
    icon: Mic,
  },
  {
    title: "Optimize LinkedIn",
    description: "Headline, about and experience, rewritten.",
    href: "/linkedin-optimizer",
    icon: Linkedin,
  },
  {
    title: "Explore jobs",
    description: "Live listings, saved to your profile.",
    href: "/job-explorer",
    icon: Briefcase,
  },
  {
    title: "Plan your career",
    description: "Stages, skills and learning resources.",
    href: "/career-explorer",
    icon: Compass,
  },
];

const workflow = [
  {
    step: "01",
    title: "Build",
    description: "Create your resume from one profile.",
    icon: FileText,
  },
  {
    step: "02",
    title: "Improve",
    description: "Analyze against a real job description.",
    icon: FileSearch,
  },
  {
    step: "03",
    title: "Practice",
    description: "Mock interviews with scored feedback.",
    icon: Mic,
  },
  {
    step: "04",
    title: "Apply",
    description: "Search live listings and save the best.",
    icon: Briefcase,
  },
];

const features = [
  {
    title: "Resume Builder",
    description: "Six templates, live preview, print or PDF.",
    href: "/resume-builder",
    icon: FileText,
  },
  {
    title: "Resume Analyzer",
    description: "Match score and missing keywords against a real job description.",
    href: "/resume-analyzer",
    icon: FileSearch,
  },
  {
    title: "Mock Interview",
    description: "Voice or code, behavioural, domain, DSA and system design, with scored feedback.",
    href: "/interview-prep",
    icon: Mic,
  },
  {
    title: "Job Explorer",
    description: "Live listings, saved to your profile, salary only when disclosed.",
    href: "/job-explorer",
    icon: Briefcase,
  },
  {
    title: "LinkedIn Review",
    description: "Headline, about and experience rewritten from a profile PDF.",
    href: "/linkedin-optimizer",
    icon: Linkedin,
  },
  {
    title: "Career Roadmap",
    description: "Staged plan with skills, milestones and learning resources.",
    href: "/career-explorer",
    icon: Compass,
  },
];

const whyPoints = [
  "One profile feeds all six tools, so your story stays consistent.",
  "Every score is generated from your inputs and clearly labelled.",
  "Live job listings from Adzuna, salary shown only when disclosed.",
  "No testimonials, invented metrics, or borrowed proof.",
];

const faqs = [
  {
    q: "Is the resume score real?",
    a: "It is generated from the resume text and the job description you provide. The missing keywords are listed, and the score is a guide, not a hiring decision.",
  },
  {
    q: "Do I need an account?",
    a: "You can explore every tool, but saving resumes, interview history and job bookmarks needs an account.",
  },
  {
    q: "How do the mock interviews work?",
    a: "You answer by voice or in the code editor. The interviewer follows up, then scores clarity, structure and keyword coverage at the end.",
  },
  {
    q: "Where do the jobs come from?",
    a: "Live listings from the Adzuna directory, filtered by country, keyword and location. Salary is shown only when the listing discloses it.",
  },
];

export default function LandingPage() {
  return (
    <div
      className={`${geist.variable} ${inter.variable} min-h-screen bg-background text-foreground`}
      style={{
        fontFamily:
          "var(--font-geist), var(--font-inter), ui-sans-serif, system-ui, sans-serif",
      }}
    >
      {/* Navigation */}
      <header className="sticky top-0 z-50 border-b border-border bg-background/95 backdrop-blur">
        <div className="mx-auto flex h-16 w-full max-w-6xl items-center gap-4 px-5 sm:px-6 lg:px-8">
          <Link href="/" className="flex items-center gap-2">
            <span className="flex size-8 items-center justify-center rounded-lg bg-foreground text-background">
              <Compass className="size-4" aria-hidden />
            </span>
            <span className="text-[16px] font-semibold tracking-[-0.01em]">
              CareerSaarthi
            </span>
          </Link>

          <nav
            aria-label="Primary"
            className="ml-6 hidden items-center gap-6 text-sm md:flex"
          >
            <a
              href="#features"
              className="inline-flex min-h-11 items-center text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
            >
              Features
            </a>
            <a
              href="#workflow"
              className="inline-flex min-h-11 items-center text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
            >
              How it works
            </a>
            <a
              href="#faq"
              className="inline-flex min-h-11 items-center text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
            >
              FAQ
            </a>
          </nav>

          <div className="ml-auto flex items-center gap-2">
            <Link
              href="/signin"
              className="hidden min-h-11 items-center px-2 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground sm:inline-flex focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
            >
              Sign in
            </Link>
            <Link
              href="/resume-builder"
              className="inline-flex min-h-11 items-center gap-2 rounded-full bg-foreground px-5 text-sm font-medium text-background transition-opacity hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
            >
              Start your journey
              <ArrowRight className="size-4" aria-hidden />
            </Link>
          </div>
        </div>
      </header>

      <main>
        {/* Hero */}
        <section className="px-5 pt-16 sm:px-6 sm:pt-24 lg:px-8 lg:pt-32">
          <div className="mx-auto max-w-3xl text-center">
            <p className="text-sm font-medium uppercase tracking-[0.14em] text-muted-foreground">
              Your AI-powered career companion
            </p>
            <h1
              className="mt-6 text-[38px] font-semibold leading-[1.08] tracking-[-0.045em] text-foreground md:text-[72px]"
            >
              <span className="block">Get career-ready.</span>
              <span className="block text-muted-foreground">With AI by your side.</span>
            </h1>
            <p className="mx-auto mt-6 max-w-[60ch] text-[18px] leading-relaxed text-muted-foreground">
              Build better resumes, master interviews, and discover the right job
              opportunities — all in one intelligent workspace.
            </p>
            <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
              <Link
                href="/resume-builder"
                className="inline-flex min-h-12 items-center gap-2 rounded-full bg-foreground px-6 text-[15px] font-medium text-background transition-opacity hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
              >
                Start your journey
                <ArrowRight className="size-4" aria-hidden />
              </Link>
              <a
                href="#features"
                className="inline-flex min-h-12 items-center gap-2 rounded-full border border-border bg-background px-6 text-[15px] font-medium text-foreground transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
              >
                Explore features
              </a>
            </div>
            <p className="mt-6 text-sm text-muted-foreground">
              One profile. Six powerful career tools.
            </p>
          </div>

          {/* Product workspace preview */}
          <div className="mx-auto mt-16 max-w-6xl sm:mt-20">
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {heroCards.map((card) => {
                const Icon = card.icon;
                return (
                  <Link
                    key={card.href}
                    href={card.href}
                    className="group flex items-start gap-4 rounded-xl border border-border bg-card p-5 transition-colors hover:bg-muted/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
                  >
                    <span className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-secondary text-foreground">
                      <Icon className="size-4" aria-hidden />
                    </span>
                    <span className="min-w-0">
                      <span className="block text-[15px] font-medium">
                        {card.title}
                      </span>
                      <span className="mt-0.5 block text-sm leading-relaxed text-muted-foreground">
                        {card.description}
                      </span>
                    </span>
                    <ArrowRight
                      className="ml-auto size-4 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-0.5"
                      aria-hidden
                    />
                  </Link>
                );
              })}
            </div>
          </div>
        </section>

        {/* Workflow */}
        <section
          id="workflow"
          className="mx-auto w-full max-w-6xl px-5 py-20 sm:px-6 lg:px-8 lg:py-28"
        >
          <div className="max-w-2xl">
            <h2 className="text-[clamp(1.75rem,3vw,2.5rem)] font-semibold tracking-[-0.02em]">
              Build. Improve. Practice. Apply.
            </h2>
            <p className="mt-4 max-w-[58ch] text-base leading-relaxed text-muted-foreground">
              A simple loop. Each step reads the same profile, so the story stays
              consistent from your first draft to your final application.
            </p>
          </div>

          <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {workflow.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.title}
                  className="rounded-xl border border-border bg-card p-6 transition-colors hover:bg-muted/40"
                >
                  <div className="flex items-center justify-between">
                    <span className="flex size-10 items-center justify-center rounded-lg bg-secondary text-foreground">
                      <Icon className="size-4" aria-hidden />
                    </span>
                    <span className="text-xs font-medium tabular-nums text-muted-foreground">
                      {item.step}
                    </span>
                  </div>
                  <h3 className="mt-5 text-[17px] font-medium">{item.title}</h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
                    {item.description}
                  </p>
                </div>
              );
            })}
          </div>
        </section>

        {/* Features */}
        <section
          id="features"
          className="mx-auto w-full max-w-6xl px-5 py-20 sm:px-6 lg:px-8 lg:py-28"
        >
          <div className="max-w-2xl">
            <h2 className="text-[clamp(1.75rem,3vw,2.5rem)] font-semibold tracking-[-0.02em]">
              Six tools. One profile.
            </h2>
            <p className="mt-4 max-w-[58ch] text-base leading-relaxed text-muted-foreground">
              The resume, the interview and the job search all reason from the
              same skills and goals, so the advice does not reset between screens.
            </p>
          </div>

          <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {features.map((feature) => {
              const Icon = feature.icon;
              return (
                <Link
                  key={feature.href}
                  href={feature.href}
                  className="group flex flex-col rounded-xl border border-border bg-card p-6 transition-colors hover:bg-muted/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
                >
                  <span className="flex size-10 items-center justify-center rounded-lg bg-secondary text-foreground">
                    <Icon className="size-4" aria-hidden />
                  </span>
                  <h3 className="mt-5 text-[17px] font-medium">
                    {feature.title}
                  </h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
                    {feature.description}
                  </p>
                  <span className="mt-5 inline-flex items-center gap-1 text-sm font-medium text-foreground">
                    Open
                    <ArrowRight
                      className="size-3.5 transition-transform group-hover:translate-x-0.5"
                      aria-hidden
                    />
                  </span>
                </Link>
              );
            })}
          </div>
        </section>

        {/* Why CareerSaarthi */}
        <section className="mx-auto w-full max-w-6xl px-5 py-20 sm:px-6 lg:px-8 lg:py-28">
          <div className="grid gap-10 lg:grid-cols-12 lg:items-start">
            <div className="lg:col-span-5">
              <h2 className="text-[clamp(1.75rem,3vw,2.5rem)] font-semibold tracking-[-0.02em]">
                Why CareerSaarthi
              </h2>
              <p className="mt-4 max-w-[42ch] text-base leading-relaxed text-muted-foreground">
                A focused workspace for the whole job search. Honest by design:
                nothing on the page is invented.
              </p>
            </div>
            <ul className="grid gap-3 lg:col-span-7">
              {whyPoints.map((point) => (
                <li
                  key={point}
                  className="flex items-start gap-3 rounded-xl border border-border bg-card p-5"
                >
                  <span className="mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full bg-secondary text-foreground">
                    <Sparkles className="size-3" aria-hidden />
                  </span>
                  <span className="text-[15px] leading-relaxed">{point}</span>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* FAQ */}
        <section
          id="faq"
          className="mx-auto w-full max-w-6xl px-5 py-20 sm:px-6 lg:px-8 lg:py-28"
        >
          <div className="grid gap-8 lg:grid-cols-12">
            <div className="lg:col-span-4">
              <h2 className="text-[clamp(1.75rem,3vw,2.5rem)] font-semibold tracking-[-0.02em]">
                Frequently asked
              </h2>
              <p className="mt-4 max-w-[34ch] text-base leading-relaxed text-muted-foreground">
                A few honest answers before you start. No hidden print.
              </p>
            </div>
            <div className="overflow-hidden rounded-xl border border-border lg:col-span-8">
              {faqs.map((faq, index) => (
                <div
                  key={faq.q}
                  className={`p-6 sm:p-7 ${
                    index !== faqs.length - 1 ? "border-b border-border" : ""
                  }`}
                >
                  <h3 className="text-[17px] font-medium tracking-[-0.01em]">
                    {faq.q}
                  </h3>
                  <p className="mt-2 max-w-[72ch] text-[15px] leading-relaxed text-muted-foreground">
                    {faq.a}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Final CTA */}
        <section className="px-5 pb-6 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-6xl rounded-2xl border border-border bg-card px-6 py-16 text-center sm:px-10 sm:py-20">
            <h2 className="text-[clamp(1.75rem,4vw,2.75rem)] font-semibold tracking-[-0.02em]">
              Your next opportunity starts here.
            </h2>
            <p className="mx-auto mt-4 max-w-[52ch] text-base leading-relaxed text-muted-foreground">
              One profile, six tools, and a next step on every screen. Free to
              start.
            </p>
            <Link
              href="/resume-builder"
              className="mt-7 inline-flex min-h-12 items-center gap-2 rounded-full bg-foreground px-6 text-[15px] font-medium text-background transition-opacity hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
            >
              Start your journey
              <ArrowRight className="size-4" aria-hidden />
            </Link>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="border-t border-border">
        <div className="mx-auto flex w-full max-w-6xl flex-col gap-6 px-5 py-10 sm:px-6 lg:px-8">
          <div className="flex flex-col gap-6 sm:flex-row sm:items-start sm:justify-between">
            <div className="max-w-xs">
              <Link href="/" className="flex items-center gap-2">
                <span className="flex size-8 items-center justify-center rounded-lg bg-foreground text-background">
                  <Compass className="size-4" aria-hidden />
                </span>
                <span className="text-[16px] font-semibold tracking-[-0.01em]">
                  CareerSaarthi
                </span>
              </Link>
              <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
                A guided route from where you are to the role you want.
              </p>
            </div>

            <div className="flex flex-wrap gap-8 text-sm">
              <nav aria-label="Tools" className="flex flex-col gap-2">
                <span className="text-[11px] font-semibold uppercase tracking-[0.13em] text-muted-foreground">
                  Tools
                </span>
                {features.map((feature) => (
                  <Link
                    key={feature.href}
                    href={feature.href}
                    className="text-muted-foreground transition-colors hover:text-foreground"
                  >
                    {feature.title}
                  </Link>
                ))}
              </nav>
              <nav aria-label="Account" className="flex flex-col gap-2">
                <span className="text-[11px] font-semibold uppercase tracking-[0.13em] text-muted-foreground">
                  Account
                </span>
                <Link
                  href="/dashboard"
                  className="text-muted-foreground transition-colors hover:text-foreground"
                >
                  Dashboard
                </Link>
                <Link
                  href="/profile"
                  className="text-muted-foreground transition-colors hover:text-foreground"
                >
                  Profile
                </Link>
                <Link
                  href="/signin"
                  className="text-muted-foreground transition-colors hover:text-foreground"
                >
                  Sign in
                </Link>
              </nav>
            </div>
          </div>

          <div className="flex flex-col gap-2 border-t border-border pt-6 text-[12px] text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
            <p>© {new Date().getFullYear()} CareerSaarthi. All rights reserved.</p>
            <p>Scores are generated from your inputs and labelled.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
