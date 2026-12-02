"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  ArrowRight,
  ArrowUpRight,
  Briefcase,
  Compass,
  FileSearch,
  FileText,
  Linkedin,
  Map as MapIcon,
  Mic,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { ThemeToggle } from "@/components/theme-toggle";
import map1900 from "@/assets/topographic-map-of-a-portion-of-the.jpg";
import surveyor1968 from "@/assets/wild-t2-theodolite-july-1968.jpg";
import zeissPhoto from "@/assets/surveying-instrument-carl-zeiss-jena-rontgen-gedachtnisstatt.jpg";
import kaweahMap from "@/assets/topographic-map-of-kaweah-river.jpg";

type Stage = {
  name: string;
  short: string;
  body: string;
  image: typeof map1900;
  alt: string;
  icon: LucideIcon;
  point: { x: number; y: number };
};

const stages: Stage[] = [
  {
    name: "Survey",
    short: "One profile, every tool",
    body: "Add your experience once. One profile feeds every tool, so nothing is typed twice.",
    image: surveyor1968,
    alt: "A surveyor looking through a Wild T2 theodolite, 1968",
    icon: Compass,
    point: { x: 10, y: 78 },
  },
  {
    name: "Plot",
    short: "Résumé and LinkedIn",
    body: "Build the résumé or upload a draft. The analyzer lists the keywords the job asks for that yours is missing.",
    image: map1900,
    alt: "A 1900 USGS topographic map of the Berkeley Hills",
    icon: FileText,
    point: { x: 31.25, y: 63.3 },
  },
  {
    name: "Rehearse",
    short: "Voice or code interview",
    body: "Answer by voice or in the code editor. The interviewer follows up, then scores clarity and coverage.",
    image: zeissPhoto,
    alt: "A Carl Zeiss surveying instrument",
    icon: Mic,
    point: { x: 26.9, y: 41.7 },
  },
  {
    name: "Apply",
    short: "Live listings",
    body: "Search live listings by market, save the ones worth a second look, and apply from the card.",
    image: kaweahMap,
    alt: "A USGS topographic map of the Kaweah River",
    icon: Briefcase,
    point: { x: 65, y: 23.3 },
  },
];

const tools = [
  { name: "Résumé Builder", href: "/resume-builder", note: "Six templates, live preview, print or PDF.", icon: FileText },
  { name: "Résumé Analyzer", href: "/resume-analyzer", note: "Match score against a real job description.", icon: FileSearch },
  { name: "Mock Interview", href: "/interview-prep", note: "Voice or code, follow-ups, scored feedback.", icon: Mic },
  { name: "Job Explorer", href: "/job-explorer", note: "Live listings, saved to your profile.", icon: Briefcase },
  { name: "LinkedIn Review", href: "/linkedin-optimizer", note: "Headline, about and experience, rewritten.", icon: Linkedin },
  { name: "Career Roadmap", href: "/career-explorer", note: "Stages, skills and learning resources.", icon: MapIcon },
];

const fieldCard = [
  "One profile · six tools",
  "Listings from Adzuna · salary only when disclosed",
  "Scores generated from your inputs · labelled",
  "Drafts stay in this browser · sign in to save",
  "No testimonials · no invented outcomes",
];

const faqs = [
  {
    q: "Is the résumé score real?",
    a: "It is generated from the résumé text and the job description you provide. The missing keywords are listed, and the score is a guide, not a hiring decision.",
  },
  {
    q: "Do I need an account?",
    a: "You can explore every tool, but saving résumés, interview history and job bookmarks needs an account.",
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

const routePath =
  "M80 470 C 140 445, 215 430, 250 380 S 285 300, 215 250 S 390 195, 520 140";
const destinationPath = "M520 140 C 570 120, 610 105, 650 95";

export default function LandingPage() {
  const [active, setActive] = useState(0);
  const stage = stages[active];

  return (
    <div className="landing-mint min-h-screen bg-background text-foreground">
      <style>{`
        .landing-mint {
          --l-button: #262626;
          --l-button-fg: #fafafa;
          --l-gradient: linear-gradient(145deg, var(--accent), var(--secondary) 55%, var(--card));
          --l-shadow-card: 0 1px 2px rgba(13, 15, 13, 0.04),
            0 18px 44px rgba(13, 15, 13, 0.05);
          --l-shadow-soft: 0 10px 30px -6px rgba(15, 15, 26, 0.1),
            0 2px 6px rgba(15, 15, 26, 0.05);
          font-family: var(--font-sans);
          background: var(--background);
          color: var(--foreground);
        }
        .dark .landing-mint {
          --l-button: #eaf6ee;
          --l-button-fg: #102018;
          --l-gradient: linear-gradient(145deg, var(--card), var(--secondary) 55%, var(--background));
          --l-shadow-card: 0 1px 2px rgba(0, 0, 0, 0.2), 0 18px 44px rgba(0, 0, 0, 0.28);
          --l-shadow-soft: 0 10px 30px -6px rgba(0, 0, 0, 0.35), 0 2px 6px rgba(0, 0, 0, 0.2);
        }
        .landing-mint ::selection { background: var(--primary); color: var(--primary-foreground); }
        .landing-mint section[id] { scroll-margin-top: 84px; }
        .l-display {
          font-family: var(--font-sans);
          font-weight: 500;
          letter-spacing: -0.035em;
          line-height: 1.01;
        }
        .l-heading {
          font-family: var(--font-sans);
          font-weight: 500;
          letter-spacing: -0.03em;
          line-height: 1.06;
        }
        .l-hero-panel {
          background: var(--l-gradient);
          border: 1px solid var(--border);
          border-radius: 40px;
        }
        .l-pill {
          display: inline-flex;
          min-height: 46px;
          align-items: center;
          justify-content: center;
          gap: 8px;
          border: 1px solid var(--border);
          border-radius: 9999px;
          background: var(--card);
          padding: 0 20px;
          color: var(--foreground);
          font-size: 14px;
          font-weight: 500;
          transition: background-color 160ms var(--ease-soft, ease), transform 160ms ease;
        }
        .l-pill:hover { background: var(--muted); }
        .l-pill:active { transform: translateY(1px); }
        .l-pill:focus-visible { outline: 2px solid var(--ring); outline-offset: 3px; }
        .l-pill-dark {
          display: inline-flex;
          min-height: 50px;
          align-items: center;
          justify-content: center;
          gap: 9px;
          border: none;
          border-radius: 9999px;
          background: var(--l-button);
          padding: 0 24px;
          color: var(--l-button-fg);
          font-size: 16px;
          font-weight: 500;
          transition: opacity 160ms ease, transform 160ms ease;
        }
        .l-pill-dark:hover { opacity: 0.88; }
        .l-pill-dark:active { transform: translateY(1px); }
        .l-pill-dark:focus-visible { outline: 2px solid var(--ring); outline-offset: 3px; }
        .l-card {
          border: 1px solid var(--border);
          border-radius: 24px;
          background: var(--card);
          box-shadow: var(--l-shadow-card);
        }
        .l-duotone { overflow: hidden; }
        .l-duotone img { filter: grayscale(1) contrast(1.04) brightness(1.04); }
        .dark .l-duotone img { filter: grayscale(1) contrast(1.02) brightness(0.68); }
        .l-drift { animation: l-drift 26s ease-in-out infinite alternate; }
        .l-rise { animation: l-rise 760ms cubic-bezier(0.22, 0.61, 0.36, 1) both; }
        .l-rise-2 { animation-delay: 90ms; }
        .l-rise-3 { animation-delay: 170ms; }
        .l-rise-4 { animation-delay: 250ms; }
        .l-route-run {
          animation: l-route 1500ms cubic-bezier(0.22, 1, 0.36, 1) 350ms both;
          stroke-dasharray: 700;
          stroke-dashoffset: 700;
        }
        .l-wordmark-fade {
          background: linear-gradient(180deg, var(--foreground) 0%, var(--foreground) 42%, transparent 100%);
          -webkit-background-clip: text;
          background-clip: text;
          color: transparent;
        }
        @keyframes l-route { to { stroke-dashoffset: 0; } }
        @keyframes l-drift { from { transform: scale(1.02); } to { transform: scale(1.07) translate3d(-1%, -1%, 0); } }
        @keyframes l-rise { from { opacity: 0; transform: translateY(16px); } to { opacity: 1; transform: none; } }
        @supports (animation-timeline: view()) {
          .l-on-scroll {
            animation: l-drift-in linear both;
            animation-timeline: view();
            animation-range: entry 8% entry 36%;
          }
        }
        @keyframes l-drift-in { from { transform: translateY(18px); } to { transform: none; } }
        @media (prefers-reduced-motion: reduce) {
          .l-drift, .l-rise, .l-route-run, .l-on-scroll { animation: none; transform: none; opacity: 1; }
          .l-route-run { stroke-dashoffset: 0; }
        }
      `}</style>

      <header className="sticky top-0 z-50 border-b border-border bg-background">
        <div className="mx-auto flex h-16 w-full max-w-[1360px] items-center gap-6 px-5 sm:px-7 lg:px-10">
          <Link href="/" className="flex items-center gap-2.5">
            <span className="flex size-8 items-center justify-center rounded-full bg-primary">
              <Compass className="size-4 text-primary-foreground" aria-hidden />
            </span>
            <span className="text-[17px] font-semibold tracking-[-0.01em]">
              CareerSaarthi
            </span>
          </Link>

          <nav aria-label="Landing" className="ml-4 hidden items-center gap-6 text-sm md:flex">
            <a href="#route" className="relative inline-flex min-h-11 items-center font-medium text-foreground after:absolute after:-bottom-[11px] after:left-0 after:h-0.5 after:w-full after:bg-primary">
              Product
            </a>
            <a href="#field-card" className="inline-flex min-h-11 items-center text-muted-foreground transition-colors hover:text-foreground">
              Field card
            </a>
            <a href="#field-notes" className="inline-flex min-h-11 items-center text-muted-foreground transition-colors hover:text-foreground">
              FAQ
            </a>
          </nav>

          <div className="ml-auto flex items-center gap-2">
            <ThemeToggle className="size-10 text-muted-foreground" />
            <Link href="/signin" className="hidden min-h-11 items-center px-2 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground sm:inline-flex">
              Sign in
            </Link>
            <Link href="/resume-builder" className="l-pill-dark">
              Start
              <ArrowRight className="size-4" aria-hidden />
            </Link>
          </div>
        </div>
      </header>

      <main>
        <section className="px-4 pt-4 sm:px-6 sm:pt-6 lg:px-10">
          <div className="l-hero-panel mx-auto w-full max-w-[1280px] px-4 pb-4 pt-14 sm:px-6 sm:pt-20 lg:pt-24">
            <div className="mx-auto max-w-3xl text-center">
              <h1 className="l-display l-rise text-[clamp(2.65rem,5.3vw,4.15rem)]">
                Your career, surveyed.
              </h1>
              <p className="l-rise l-rise-2 mx-auto mt-5 max-w-[60ch] text-[17px] leading-relaxed text-foreground/75 sm:text-lg">
                One profile plots the résumé, the interview and the live job
                search on the same map — so the next step is measured, not
                guessed.
              </p>
              <div className="l-rise l-rise-3 mt-7 flex justify-center">
                <Link href="/resume-builder" className="l-pill-dark">
                  Start your route
                  <ArrowRight className="size-4" aria-hidden />
                </Link>
              </div>
              <p className="l-rise l-rise-4 mt-4 text-sm text-foreground/60">
                Interactive preview · sample route
              </p>

              <div className="l-rise l-rise-4 mt-5 flex items-center justify-center gap-2.5 sm:gap-3">
                {stages.map((item, index) => {
                  const Icon = item.icon;
                  const isActive = active === index;
                  return (
                    <button
                      key={item.name}
                      type="button"
                      onClick={() => setActive(index)}
                      aria-pressed={isActive}
                      aria-label={item.name}
                      className={`flex size-12 items-center justify-center rounded-full border transition-all sm:size-14 ${
                        isActive
                          ? "border-primary bg-card text-primary ring-4 ring-primary/10"
                          : "border-border bg-card/70 text-muted-foreground hover:bg-card hover:text-foreground"
                      }`}
                    >
                      <Icon className="size-5" aria-hidden />
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="mx-auto mt-8 w-full max-w-[1128px] sm:mt-10">
              <div className="overflow-hidden rounded-[22px] border border-white/70 bg-card shadow-[var(--l-shadow-soft)] dark:border-border">
                <div className="flex h-11 items-center gap-3 border-b border-border px-3 sm:px-4">
                  <span className="flex items-center gap-1.5" aria-hidden>
                    <span className="size-2 rounded-full bg-border" />
                    <span className="size-2 rounded-full bg-border" />
                    <span className="size-2 rounded-full bg-border" />
                  </span>
                  <span className="mx-auto flex items-center gap-1.5 rounded-full bg-muted px-3 py-1 text-[11px] text-muted-foreground sm:text-xs">
                    <Compass className="size-3" aria-hidden />
                    careersaarthi.app / route
                  </span>
                  <span className="hidden items-center gap-1.5 text-[11px] text-muted-foreground sm:flex">
                    <span className="size-1.5 rounded-full bg-primary" aria-hidden />
                    Preview
                  </span>
                </div>

                <div className="grid md:grid-cols-[0.9fr_1.1fr]">
                  <div className="p-5 sm:p-6 lg:p-7">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <h2 className="text-lg font-medium tracking-[-0.01em]">Route overview</h2>
                        <p className="mt-0.5 text-xs text-muted-foreground">
                          Four control points · one profile
                        </p>
                      </div>
                      <span className="rounded-full bg-secondary px-2.5 py-1 text-[11px] font-medium text-secondary-foreground">
                        Live route
                      </span>
                    </div>

                    <ol className="mt-5 space-y-1">
                      {stages.map((item, index) => {
                        const isActive = active === index;
                        return (
                          <li key={item.name}>
                            <button
                              type="button"
                              onClick={() => setActive(index)}
                              aria-pressed={isActive}
                              className={`flex w-full items-center gap-3 rounded-xl p-2.5 text-left transition-colors ${
                                isActive ? "bg-secondary" : "hover:bg-muted"
                              }`}
                            >
                              <span
                                className={`flex size-7 shrink-0 items-center justify-center rounded-full text-xs font-semibold tabular-nums ${
                                  isActive
                                    ? "bg-primary text-primary-foreground"
                                    : "border border-border bg-card text-muted-foreground"
                                }`}
                              >
                                {index + 1}
                              </span>
                              <span className="min-w-0">
                                <span className="block text-sm font-medium">{item.name}</span>
                                <span className="block text-xs text-muted-foreground">{item.short}</span>
                              </span>
                              <ArrowRight
                                className={`ml-auto size-3.5 shrink-0 transition-opacity ${
                                  isActive ? "text-primary opacity-100" : "opacity-0"
                                }`}
                                aria-hidden
                              />
                            </button>
                          </li>
                        );
                      })}
                    </ol>

                    <div className="mt-5 overflow-hidden rounded-2xl border border-border">
                      <div className="l-duotone relative aspect-[16/8]">
                        <Image
                          src={stage.image}
                          alt={stage.alt}
                          fill
                          sizes="(max-width: 1024px) 90vw, 380px"
                          className="object-cover"
                        />
                      </div>
                      <p className="p-3 text-xs leading-relaxed text-muted-foreground">
                        {stage.body}
                      </p>
                    </div>
                  </div>

                  <div className="relative min-h-[300px] overflow-hidden border-t border-border sm:min-h-[360px] md:min-h-[460px] md:border-l md:border-t-0">
                    <div className="l-duotone l-drift absolute inset-0">
                      <Image
                        src={map1900}
                        alt="A 1900 USGS topographic map of the Berkeley Hills, with a route plotted across it"
                        fill
                        priority
                        placeholder="blur"
                        sizes="(max-width: 1024px) 100vw, 640px"
                        className="object-cover object-[46%_44%]"
                      />
                    </div>

                    <svg
                      aria-hidden
                      viewBox="0 0 800 600"
                      preserveAspectRatio="none"
                      className="absolute inset-0 h-full w-full"
                    >
                      <path
                        d={routePath}
                        fill="none"
                        stroke="var(--card)"
                        strokeWidth={9}
                        strokeLinecap="round"
                        vectorEffect="non-scaling-stroke"
                      />
                      <path
                        d={routePath}
                        pathLength={700}
                        className="l-route-run"
                        fill="none"
                        stroke="var(--foreground)"
                        strokeWidth={2.6}
                        strokeLinecap="round"
                        vectorEffect="non-scaling-stroke"
                      />
                      <path
                        d={destinationPath}
                        fill="none"
                        stroke="var(--card)"
                        strokeWidth={5}
                        strokeDasharray="2 7"
                        strokeLinecap="round"
                        vectorEffect="non-scaling-stroke"
                      />
                      <path
                        d={destinationPath}
                        fill="none"
                        stroke="var(--foreground)"
                        strokeWidth={1.8}
                        strokeDasharray="2 7"
                        strokeLinecap="round"
                        vectorEffect="non-scaling-stroke"
                      />
                      <g transform="translate(652 94)">
                        <rect
                          x="-6"
                          y="-6"
                          width="12"
                          height="12"
                          fill="var(--primary)"
                          stroke="var(--card)"
                          strokeWidth="2"
                          transform="rotate(45)"
                        />
                      </g>
                    </svg>

                    {stages.map((item, index) => {
                      const isActive = active === index;
                      return (
                        <button
                          key={item.name}
                          type="button"
                          onClick={() => setActive(index)}
                          aria-label={`Control point ${index + 1}: ${item.name}`}
                          aria-pressed={isActive}
                          style={{ left: `${item.point.x}%`, top: `${item.point.y}%` }}
                          className={`absolute z-10 flex size-8 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border-2 text-[11px] font-semibold tabular-nums transition-colors ${
                            isActive
                              ? "border-primary bg-primary text-primary-foreground"
                              : "border-foreground/25 bg-card text-foreground hover:border-primary hover:text-primary"
                          }`}
                        >
                          {index + 1}
                        </button>
                      );
                    })}

                    <span className="absolute bottom-3 left-3 rounded-full bg-card/95 px-3 py-1.5 text-[11px] text-muted-foreground shadow-sm">
                      Berkeley Hills, 1900 · route plotted
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section id="route" className="mx-auto w-full max-w-[1360px] px-5 py-20 sm:px-7 lg:px-10 lg:py-28">
          <div className="max-w-2xl">
            <h2 className="l-heading text-[clamp(2rem,3.6vw,3.15rem)]">
              Four control points.
            </h2>
            <p className="mt-4 max-w-[58ch] text-base leading-relaxed text-muted-foreground">
              The order matters. Survey what you have, plot it as evidence,
              rehearse the conversation, then apply. Every tool reads the same
              profile, so the story stays consistent.
            </p>
          </div>

          <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {stages.map((item, index) => (
              <article
                key={item.name}
                className="l-on-scroll l-card overflow-hidden rounded-[24px]"
              >
                <div className="l-duotone relative aspect-[4/3]">
                  <Image
                    src={item.image}
                    alt={item.alt}
                    fill
                    sizes="(max-width: 640px) 90vw, (max-width: 1024px) 45vw, 300px"
                    className="object-cover"
                  />
                </div>
                <div className="p-5">
                  <p className="text-xs font-medium text-primary">
                    {String(index + 1).padStart(2, "0")}
                  </p>
                  <h3 className="mt-2 text-lg font-medium">{item.name}</h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
                    {item.body}
                  </p>
                </div>
              </article>
            ))}
          </div>
        </section>

        <section className="mx-auto w-full max-w-[1360px] px-5 pb-20 sm:px-7 lg:px-10 lg:pb-28">
          <div className="grid gap-8 lg:grid-cols-12 lg:items-end">
            <div className="lg:col-span-5">
              <h2 className="l-heading text-[clamp(2rem,3.4vw,2.9rem)]">
                Six tools, one profile.
              </h2>
              <p className="mt-4 max-w-[42ch] text-base leading-relaxed text-muted-foreground">
                The résumé, the interview and the job search all reason from the
                same skills and goals, so the advice does not reset between
                screens.
              </p>
            </div>
            <p className="text-sm text-muted-foreground lg:col-span-4 lg:col-start-9">
              Every score is generated from your inputs and labelled. Salary
              appears only when the listing discloses it.
            </p>
          </div>

          <div className="l-card mt-8 overflow-hidden rounded-[28px] p-0">
            <div className="grid sm:grid-cols-2">
              {tools.map((tool) => {
                const Icon = tool.icon;
                return (
                  <Link
                    key={tool.href}
                    href={tool.href}
                    className="group flex items-start gap-4 border-b border-border p-5 transition-colors last:border-b-0 hover:bg-muted/60 sm:p-6 sm:[&:nth-last-child(-n+2)]:border-b-0 sm:[&:nth-child(odd)]:border-r"
                  >
                    <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-secondary text-primary">
                      <Icon className="size-4" aria-hidden />
                    </span>
                    <span className="min-w-0">
                      <span className="block text-[15px] font-medium">{tool.name}</span>
                      <span className="mt-0.5 block text-sm leading-relaxed text-muted-foreground">
                        {tool.note}
                      </span>
                    </span>
                    <ArrowUpRight
                      className="ml-auto size-4 shrink-0 text-muted-foreground transition-colors group-hover:text-primary"
                      aria-hidden
                    />
                  </Link>
                );
              })}
            </div>
          </div>
        </section>

        <section id="field-card" className="mx-auto w-full max-w-[1360px] px-5 pb-20 sm:px-7 lg:px-10 lg:pb-28">
          <div className="l-on-scroll l-card grid overflow-hidden rounded-[36px] lg:grid-cols-[0.92fr_1.08fr]">
            <div className="l-duotone relative min-h-[300px] lg:min-h-[460px]">
              <Image
                src={surveyor1968}
                alt="A surveyor at a Wild T2 theodolite, 1968"
                fill
                sizes="(max-width: 1024px) 100vw, 600px"
                className="object-cover object-[38%_26%]"
              />
            </div>
            <div className="p-7 sm:p-10 lg:p-12">
              <h2 className="l-heading text-[clamp(1.8rem,2.8vw,2.5rem)]">
                What this is. And what it is not.
              </h2>
              <p className="mt-4 max-w-[48ch] text-base leading-relaxed text-muted-foreground">
                A field card for the product, in plain language. If a number did
                not come from your inputs or a live listing, it is not on the
                page.
              </p>
              <ul className="mt-7 space-y-3.5">
                {fieldCard.map((line) => (
                  <li key={line} className="flex gap-3 text-[15px] leading-relaxed">
                    <span className="mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full bg-secondary text-primary">
                      <svg viewBox="0 0 12 12" className="size-3" fill="none" aria-hidden>
                        <path d="M2.5 6.2 4.8 8.5 9.5 3.5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
                      </svg>
                    </span>
                    <span>{line}</span>
                  </li>
                ))}
              </ul>
              <p className="mt-8 text-lg font-medium tracking-[-0.01em] text-primary">
                No invented numbers. No borrowed proof.
              </p>
            </div>
          </div>
        </section>

        <section id="field-notes" className="mx-auto w-full max-w-[1360px] px-5 pb-20 sm:px-7 lg:px-10 lg:pb-28">
          <div className="grid gap-8 lg:grid-cols-12">
            <div className="lg:col-span-4">
              <h2 className="l-heading text-[clamp(2rem,3.2vw,2.8rem)]">
                Field notes.
              </h2>
              <p className="mt-4 max-w-[34ch] text-base leading-relaxed text-muted-foreground">
                Four honest answers before you sign up. No toggles, no hidden
                print.
              </p>
            </div>

            <div className="l-card overflow-hidden rounded-[28px] p-0 lg:col-span-8">
              {faqs.map((faq) => (
                <div key={faq.q} className="border-b border-border p-6 last:border-b-0 sm:p-7">
                  <h3 className="text-[17px] font-medium tracking-[-0.01em]">{faq.q}</h3>
                  <p className="mt-2 max-w-[72ch] text-[15px] leading-relaxed text-muted-foreground">
                    {faq.a}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="px-4 pb-6 sm:px-6 lg:px-10">
          <div className="l-hero-panel mx-auto w-full max-w-[1280px] px-6 py-16 text-center sm:px-10 sm:py-20">
            <h2 className="l-heading mx-auto max-w-[20ch] text-[clamp(2rem,4vw,3.4rem)]">
              Start at the right control point.
            </h2>
            <p className="mx-auto mt-4 max-w-[52ch] text-base leading-relaxed text-foreground/75">
              One profile, six tools, and a next step on every screen. Free to
              start; no card, no invented outcomes.
            </p>
            <p className="mt-3 text-sm font-medium text-foreground/60">
              Where you are → the role you want
            </p>
            <Link href="/resume-builder" className="l-pill-dark mt-7">
              Start your route
              <ArrowRight className="size-4" aria-hidden />
            </Link>
          </div>
        </section>
      </main>

      <footer className="mt-10 border-t border-border bg-background">
        <div className="mx-auto w-full max-w-[1360px] overflow-hidden px-5 pb-8 pt-14 sm:px-7 lg:px-10">
          <div className="mx-auto grid max-w-5xl gap-10 sm:grid-cols-2 lg:grid-cols-[1.2fr_1fr_1fr_1fr]">
            <div className="max-w-xs">
              <Link href="/" className="flex items-center gap-2.5">
                <span className="flex size-8 items-center justify-center rounded-full bg-primary">
                  <Compass className="size-4 text-primary-foreground" aria-hidden />
                </span>
                <span className="text-[17px] font-semibold tracking-[-0.01em]">
                  CareerSaarthi
                </span>
              </Link>
              <p className="mt-4 text-sm leading-relaxed text-muted-foreground">
                A guided route from where you are to the role you want. One
                profile, six tools, and a next step on every screen.
              </p>
              <span className="mt-5 inline-flex items-center gap-2 rounded-full bg-secondary px-3 py-1.5 text-xs font-medium text-secondary-foreground">
                <span className="size-1.5 rounded-full bg-primary" aria-hidden />
                Free to start · no card
              </span>
            </div>

            <nav aria-label="Tools" className="text-sm">
              <h2 className="mb-3 text-[11px] font-semibold uppercase tracking-[0.13em] text-muted-foreground">
                Tools
              </h2>
              <ul className="space-y-2">
                {tools.map((tool) => (
                  <li key={tool.href}>
                    <Link href={tool.href} className="inline-flex min-h-9 items-center text-muted-foreground transition-colors hover:text-foreground">
                      {tool.name}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>

            <nav aria-label="Account" className="text-sm">
              <h2 className="mb-3 text-[11px] font-semibold uppercase tracking-[0.13em] text-muted-foreground">
                Account
              </h2>
              <ul className="space-y-2">
                <li><Link href="/dashboard" className="inline-flex min-h-9 items-center text-muted-foreground transition-colors hover:text-foreground">Dashboard</Link></li>
                <li><Link href="/profile" className="inline-flex min-h-9 items-center text-muted-foreground transition-colors hover:text-foreground">Profile</Link></li>
                <li><Link href="/interview-history" className="inline-flex min-h-9 items-center text-muted-foreground transition-colors hover:text-foreground">Interview history</Link></li>
                <li><Link href="/signin" className="inline-flex min-h-9 items-center text-muted-foreground transition-colors hover:text-foreground">Sign in</Link></li>
              </ul>
            </nav>

            <nav aria-label="Project" className="text-sm">
              <h2 className="mb-3 text-[11px] font-semibold uppercase tracking-[0.13em] text-muted-foreground">
                Project
              </h2>
              <ul className="space-y-2">
                <li><a href="https://github.com/DiwakarMishra-CODER/CareerSaarthi" target="_blank" rel="noreferrer" className="inline-flex min-h-9 items-center text-muted-foreground transition-colors hover:text-foreground">GitHub ↗</a></li>
                <li><a href="#route" className="inline-flex min-h-9 items-center text-muted-foreground transition-colors hover:text-foreground">How it works</a></li>
                <li><a href="#field-notes" className="inline-flex min-h-9 items-center text-muted-foreground transition-colors hover:text-foreground">FAQ</a></li>
              </ul>
            </nav>
          </div>

          <div className="mx-auto mt-10 flex max-w-5xl flex-wrap items-center justify-center gap-2 border-t border-border pt-6">
            <span className="rounded-full border border-border bg-card px-3 py-1.5 text-xs text-muted-foreground">
              Live listings · Adzuna
            </span>
            <span className="rounded-full border border-border bg-card px-3 py-1.5 text-xs text-muted-foreground">
              Scores labelled · no testimonials
            </span>
            <span className="rounded-full border border-border bg-card px-3 py-1.5 text-xs text-muted-foreground">
              Maps · USGS, public domain
            </span>
          </div>

          <p aria-hidden className="l-display l-wordmark-fade mx-auto mt-10 w-full max-w-5xl select-none whitespace-nowrap text-center text-[clamp(2rem,9.2vw,8.5rem)]">
            CareerSaarthi
          </p>

          <div className="mx-auto flex max-w-5xl flex-col gap-3 border-t border-border pt-5 text-[12px] leading-relaxed text-muted-foreground sm:flex-row sm:items-start sm:justify-between">
            <p>© {new Date().getFullYear()} CareerSaarthi. All rights reserved.</p>
            <p className="max-w-3xl sm:text-right">
              Images:{" "}
              <a href="https://commons.wikimedia.org/wiki/File:Topographic_map_of_a_portion_of_the_Berkeley_Hills,_California.jpg" target="_blank" rel="noreferrer" className="underline underline-offset-2 hover:text-foreground">1900 USGS Berkeley Hills</a>,{" "}
              <a href="https://commons.wikimedia.org/wiki/File:Topographic_map_of_Kaweah_River.JPG" target="_blank" rel="noreferrer" className="underline underline-offset-2 hover:text-foreground">Kaweah River</a>,{" "}
              <a href="https://commons.wikimedia.org/wiki/File:Wild_T2_Theodolite,_July_1968.jpg" target="_blank" rel="noreferrer" className="underline underline-offset-2 hover:text-foreground">Wild T2, 1968</a>,{" "}
              <a href="https://n2t.net/ark:/65665/ng49ca746a5-9bc8-704b-e053-15f76fa0b4fa" target="_blank" rel="noreferrer" className="underline underline-offset-2 hover:text-foreground">Smithsonian compass</a>,{" "}
              <a href="https://commons.wikimedia.org/wiki/File:Surveying_instrument,_Carl_Zeiss,_Jena_-_R%C3%B6ntgen-Ged%C3%A4chtnisst%C3%A4tte_W%C3%BCrzburg_-_W%C3%BCrzburg,_Germany_-_DSC04363.jpg" target="_blank" rel="noreferrer" className="underline underline-offset-2 hover:text-foreground">Carl Zeiss instrument</a>.
              Scores are generated from your inputs and labelled; nothing here is a guarantee of employment.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
