<div align="center">

<br />

# 🚀 CareerSaarthi — *Decode Your Future.*

### An AI-powered career acceleration platform for high-ambition students

[![Next.js](https://img.shields.io/badge/Next.js-16-000000?style=for-the-badge&logo=next.js&logoColor=white)](https://nextjs.org)
[![React](https://img.shields.io/badge/React-19-61DAFB?style=for-the-badge&logo=react&logoColor=white)](https://react.dev)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org)
[![Tailwind](https://img.shields.io/badge/Tailwind_CSS-v4-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white)](https://tailwindcss.com)
[![Supabase](https://img.shields.io/badge/Supabase-PostgreSQL-3ECF8E?style=for-the-badge&logo=supabase&logoColor=white)](https://supabase.com)
[![Framer Motion](https://img.shields.io/badge/Framer_Motion-Animations-0055FF?style=for-the-badge&logo=framer&logoColor=white)](https://www.framer.com/motion)

<br />

> *"The gap between who you are and who you want to be is called **Saarthi**."*

</div>

---

## 📖 What is CareerSaarthi?

**CareerSaarthi** is a full-stack, AI-powered career mentorship platform built for students navigating the competitive tech industry. It consolidates every tool a job-seeker needs — resume building, AI analysis, mock interviews, LinkedIn optimization, job discovery, and career roadmaps — into one beautifully crafted, monochrome SaaS workspace.

The platform features a **premium, typography-first landing experience** with smooth GPU-accelerated animations, a thoughtfully designed light/dark theme, and a robust Next.js/Supabase backend powering real AI integrations through OpenRouter and Gemini LLMs.

---

## ✨ Core Features

### 📄 ATS Resume Builder
Build job-winning resumes with precision-crafted templates. The editor supports live preview, multiple professionally designed layouts, and exports to PDF — all ATS-optimized out of the box.

### 🔍 AI Resume Analyzer
Upload any resume PDF and receive instant, structured AI feedback: ATS compatibility scores, keyword gap analysis, and actionable improvement suggestions powered by large language models.

### 🎤 AI Mock Interview Simulator
Realistic, role-specific interview sessions driven by LLMs. Questions are generated contextually, answers are scored against clarity, structure, and keyword coverage, and every session is stored with full performance analytics and history.

### 💼 LinkedIn Optimizer
AI-driven analysis of your LinkedIn profile to identify gaps, suggest headline improvements, and provide data-driven strategies to attract recruiters — directly from a PDF export of your profile.

### 🗺️ Career Explorer & Job Finder
Discover curated career roadmaps with skill trees, learning paths, and milestones. The integrated Job Explorer surfaces real job listings (via the Adzuna API) with detailed descriptions and saves them to your profile.

### 📊 Personal Dashboard
A unified command center showing activity history, interview performance trends, resume versions, and a personalized AI assistant for quick queries — all sharing the same profile context across features.

### 🤖 AI Assistant
A personal career assistant for guidance on resumes, interviews, and career decisions.

---

## 🧠 Engineering Highlights

A few things worth calling out beyond the feature list:

- **No API keys ever ship to the browser.** Every LLM call — OpenRouter and Gemini alike — is proxied through the Next.js API routes (`/api/ai/generate`, `/api/ai/gemini`). Secrets never touch the client bundle.
- **Model fallback chains with backoff.** `/api/ai/generate` walks a prioritized list of free OpenRouter models with exponential backoff on rate limits, and falls back to a cheap paid model (`gpt-4o-mini`) only when every free option is exhausted.
- **Gemini key-pool rotation.** `/api/ai/gemini` pools multiple `GEMINI_API_KEY_*` values, picks one at random per request, and retries with backoff on 429s.
- **Server-side auth.** JWTs are verified on every protected route; the user ID is derived from the token, never trusted from the client. Resource ownership is enforced.
- **Shared profile context.** Resume, interview, and LinkedIn features all read from the same profile state, so AI feedback stays consistent across tools.
- **Graceful degradation.** The job search endpoint falls back to a curated mock listing set if the Adzuna API keys aren't configured.

---

## 🛠️ Tech Stack

### Frontend
| Technology | Purpose |
|---|---|
| **Next.js 16** (App Router) | Core framework, routing, API routes |
| **React 19** | UI library |
| **TypeScript 5** | Type safety |
| **Tailwind CSS v4** | Utility-first styling |
| **shadcn/ui (Radix)** | Accessible UI primitives |
| **Framer Motion** | Page transitions & micro-animations |
| **Geist + Inter** | Typography |
| **Lucide React** | Consistent icon system |

### Backend
| Technology | Purpose |
|---|---|
| **Next.js API Routes** (Node runtime) | REST API |
| **Supabase (PostgreSQL)** | Database & storage |
| **JWT + Google OAuth** | Secure authentication |
| **OpenRouter + Gemini** | LLM integration (server-side proxy only) |
| **bcryptjs** | Password hashing |
| **pdf-parse** | Resume/LinkedIn PDF text extraction |

---

## 🏗️ Project Architecture

```
CareerSaarthi/
├── app/
│   ├── (app)/              # Authenticated app shell + pages
│   ├── api/                # API routes (auth, profiles, resumes, interviews, roadmaps, jobs, ai, upload)
│   ├── landing/            # Landing redirect
│   ├── resume-preview/     # Public resume preview
│   ├── signin/             # Authentication
│   ├── globals.css         # Design tokens + theme
│   ├── layout.tsx          # Root layout (fonts, theme provider)
│   └── page.tsx            # Landing page
├── views/                  # Page-level client containers
├── components/             # Reusable UI + feature components
│   ├── ui/                 # shadcn/ui primitives
│   ├── Interview/          # Interview UI
│   ├── Resume/             # Resume builder & analyzer
│   ├── JobFinder/          # Job search
│   └── LinkedIn/           # LinkedIn optimizer
├── lib/
│   ├── server/             # Auth, mappers, PDF, interviews
│   ├── supabase.ts         # Service-role client (server only)
│   └── user-context.tsx    # Client auth context
├── services/ai/            # OpenRouter/Gemini/speech services
├── api/                    # Typed fetch client
├── utils/                  # Helpers & cache
├── entities/               # Schema docs (JSON)
├── supabase/schema.sql     # Database schema
└── public/                 # Static assets + fonts
```

---

## 🔌 API Overview

All routes are mounted under `/api` and, aside from `auth`, expect an authenticated user (Bearer JWT).

| Route | Responsibility |
|---|---|
| `POST /api/auth/register`, `/login`, `/google`, `GET /me` | Email/password + Google OAuth, JWT session |
| `POST /api/ai/generate` | Server-side LLM proxy with model fallback chain |
| `POST /api/ai/gemini` | Server-side Gemini proxy with rotating key pool |
| `GET/POST /api/resumes`, `POST /api/resumes/analyze` | Resume CRUD + AI ATS analysis from PDF |
| `GET/POST/PUT /api/interviews`, history, stats | Interview sessions, scoring, history & analytics |
| `GET/POST /api/profiles`, `POST /analyze-linkedin` | Profile CRUD + AI LinkedIn PDF analysis |
| `GET /api/jobs/search`, `GET/POST/DELETE /saved` | Live job search (Adzuna) + saved jobs |
| `GET/POST /api/roadmaps` | Career roadmaps |
| `POST /api/upload/profile-picture` | Profile picture upload (Supabase Storage) |

---

## 🚀 Getting Started

### Prerequisites
- Node.js ≥ 20
- A [Supabase](https://supabase.com) project
- An [OpenRouter](https://openrouter.ai) API key (and optionally a [Gemini](https://ai.google.dev) key)
- An [Adzuna](https://developer.adzuna.com) app (optional, for live jobs)

### 1. Clone the repository

```bash
git clone https://github.com/Rahulkumar0407/CareerSaarthi.git
cd CareerSaarthi
```

### 2. Configure environment variables

Copy `.env.example` to `.env` and fill in the values:

```env
PORT=4000
NEXT_PUBLIC_API_BASE_URL=http://localhost:4000
JWT_SECRET=your_long_random_secret
SUPABASE_URL=https://<project-ref>.supabase.co
SUPABASE_SERVICE_ROLE_KEY=your_service_role_secret
NEXT_PUBLIC_SUPABASE_URL=https://<project-ref>.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_anon_key
NEXT_PUBLIC_GOOGLE_CLIENT_ID=your_google_client_id
GOOGLE_CLIENT_ID=your_google_client_id
OPENROUTER_API_KEY=your_openrouter_key
GEMINI_API_KEY_1=your_gemini_key
ADZUNA_APP_ID=your_adzuna_app_id
ADZUNA_APP_KEY=your_adzuna_app_key
APP_URL=http://localhost:4000
```

Only `NEXT_PUBLIC_*` values reach the browser. Never commit `.env`.

### 3. Set up the database

1. Open your Supabase project → **SQL Editor**.
2. Paste the contents of `supabase/schema.sql` and **Run**.
3. Create a public storage bucket named `profile-pictures`.

### 4. Install & run

```bash
npm install
npm run dev            # http://localhost:4000
```

```bash
npm run typecheck      # tsc --noEmit
npm run lint           # eslint .
npm run build          # production build
npm start              # http://localhost:4000
```

---

## 🌐 Deployment

The app deploys to Vercel or Netlify (both `vercel.json` and `netlify.toml` are configured).

1. Push the repo to GitHub.
2. Import into Vercel/Netlify.
3. Add all environment variables from `.env`.
4. Deploy.
5. Add your deployed URL to Google Cloud Console → **Authorized JavaScript origins**.

---

## 🎨 Design Philosophy

CareerSaarthi is built with a **premium-first** design ethos:

- **Monochrome identity** — black ink on white paper, real archival survey imagery in grayscale, one plotted route line.
- **Geist typography** — consistent across the application.
- **Generous whitespace** — subtle borders, consistent spacing, no visual clutter.
- **Restrained motion** — CSS + Intersection Observer, premium easing, reduced-motion respected.
- **Honest by design** — scores are generated from your inputs and labelled; no invented metrics or testimonials.

---

## 🔒 Security

- JWTs verified server-side on every protected route; user ID derived from the token.
- Resource ownership enforced (users access only their own data).
- No insecure JWT fallback — app fails safely if `JWT_SECRET` is missing.
- Supabase accessed via service-role key exclusively on the server; RLS policies protect direct access.
- Remote image hosts restricted.
- Error responses avoid leaking internal details.
- No secrets exposed to the client bundle.

---

## 📋 Recommended Demo Sequence

1. Landing page — hero, workspace preview, workflow, features, FAQ.
2. Sign in (email/password or Google).
3. Dashboard — overview of tools and progress.
4. Resume Builder — create a resume from a template.
5. Resume Analyzer — paste a job description, get match score + missing keywords.
6. Mock Interview — run a voice or code session, view scored feedback.
7. Interview History — review past sessions and patterns.
8. Job Explorer — search live listings, save a job.
9. LinkedIn Optimizer — upload a profile PDF, get rewrites.
10. Career Roadmap — generate a staged plan.
11. Profile — update skills and goals.
12. Toggle light/dark theme; refresh to confirm persistence.
13. Sign out.

---

## 📬 Contact

Built by **Rahul Kumar** — Software Developer.

For queries, collaborations, or feedback — connect on LinkedIn.

---

<div align="center">

**© 2026 CareerSaarthi. All rights reserved.**

*Built for ambitious students. Powered by AI.*

</div>