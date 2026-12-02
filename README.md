# CareerSaarthi

> A guided route from where you are to the role you want.

CareerSaarthi is a Next.js monolith that turns your current experience into a credible application.
One shared profile drives six tools — the resume, the interview and the job search stop
disagreeing with each other.

## Core features

- **Resume Builder** — six templates, live preview, print or PDF.
- **Resume Analyzer** — match score and missing keywords against a real job description.
- **Mock Interview** — voice or code, behavioural, domain, DSA and system design, with scored feedback.
- **Job Explorer** — live listings from Adzuna, saved to your profile, with salary only when disclosed.
- **LinkedIn Review** — headline, about and experience rewritten from a profile PDF.
- **Career Roadmap** — staged plan with skills, milestones and learning resources.
- **AI Assistant** — guidance on resumes, interviews, and career decisions.
- **Profile & Settings** — one profile feeds every tool.

## Architecture overview

Single-repo Next.js 16 (App Router) monolith. The frontend and API live in one application.

- `app/` — App Router pages and API routes (`app/api/*`).
- `views/` — page-level client containers.
- `components/` — reusable UI (shadcn/ui based) and feature components.
- `lib/` — Supabase clients, server helpers (mappers, PDF extraction, interviews).
- `services/` — client-side AI service wrappers.
- `api/` — typed fetch client used by the frontend.

Data flow: the browser calls same-origin API routes with a JWT in `Authorization: Bearer`. API routes use the Supabase service-role client to read/write Postgres. One profile row feeds all six tools.

### Authentication

Custom JWT auth (jsonwebtoken, 7-day expiry) with bcrypt password hashing and Google OAuth (Google Identity Services → verified server-side via `google-auth-library`). Tokens are stored in `localStorage` and sent on every API request. Protected routes verify the JWT server-side and derive the user ID from it (never trusting client-supplied IDs).

### AI integration

- **OpenRouter** (`app/api/ai/generate`) — resume analysis, LinkedIn review, career roadmaps, interview feedback. Model chain with 429 backoff; `gpt-4o-mini` forced for resume/LinkedIn/explorer tasks.
- **Gemini** (`app/api/ai/gemini`) — rotating API-key pool for additional generation.
- **Adzuna** (`app/api/jobs/search`) — live job listings by country/keyword/location.

### Database structure

Supabase (Postgres). Schema in `supabase/schema.sql`. Tables:

- `users` — accounts (email/password or Google).
- `profiles` — one per user, feeds all tools.
- `resumes` — saved resumes (JSON content, template).
- `resume_analyses` — AI analysis results per resume/JD.
- `career_roadmaps` — generated roadmaps with milestones.
- `interview_sessions` — mock interview transcripts, scores, feedback.
- `saved_jobs` — bookmarked Adzuna listings.
- `interview_patterns` — canonical DSA/system-design patterns.

Row-level security is enabled with per-user policies; the app accesses data through the service-role key on the server.

## Technology stack

- Next.js 16 (App Router) + React 19 + TypeScript
- Tailwind CSS v4 + shadcn/ui (Radix)
- Supabase (Postgres + Storage)
- OpenRouter / Google Gemini (AI)
- Adzuna (job listings)
- Geist + Inter (typography)
- framer-motion (motion)
- jsonwebtoken, bcryptjs (auth)

## Local setup

```bash
npm install
cp .env.example .env   # fill in the values (see Environment)
npm run dev            # http://localhost:4000
```

```bash
npm run typecheck      # tsc --noEmit
npm run lint           # eslint .
npm run build          # production build
npm start              # http://localhost:4000
```

### Database

1. Create a Supabase project.
2. Run `supabase/schema.sql` in the SQL Editor.
3. Create a public storage bucket named `profile-pictures`.

## Environment variables

See `.env.example`. Required:

| Variable | Purpose |
|---|---|
| `PORT` | Dev server port (default 4000) |
| `NEXT_PUBLIC_API_BASE_URL` | API base URL (leave empty for same-origin) |
| `JWT_SECRET` | JWT signing secret (required; app fails without it) |
| `SUPABASE_URL` | Supabase project URL |
| `SUPABASE_SERVICE_ROLE_KEY` | Supabase service-role secret (server only) |
| `NEXT_PUBLIC_SUPABASE_URL` | Public Supabase URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Public anon key |
| `NEXT_PUBLIC_GOOGLE_CLIENT_ID` | Google OAuth client ID |
| `GOOGLE_CLIENT_ID` | Google OAuth client ID (server) |
| `OPENROUTER_API_KEY` | OpenRouter API key |
| `GEMINI_API_KEY_1` | Gemini API key |
| `ADZUNA_APP_ID` | Adzuna app ID |
| `ADZUNA_APP_KEY` | Adzuna app key |
| `APP_URL` | Public app URL (used for OpenRouter referer) |

Never commit `.env`. Only `NEXT_PUBLIC_*` values reach the browser.

## Security considerations

- JWTs are verified server-side on every protected route; the user ID is derived from the token, never trusted from the client.
- Resource ownership is enforced (users can only access their own resumes, roadmaps, interviews, saved jobs, profiles).
- The JWT fallback secret was removed; the app fails safely if `JWT_SECRET` is missing.
- Supabase is accessed via the service-role key exclusively on the server; RLS policies protect direct access.
- Remote image hosts are restricted.
- Error responses avoid leaking internal details.
- No secrets are exposed to the client bundle.

## Recommended demo sequence

1. Landing page — hero, workspace preview, workflow, features, FAQ.
2. Sign in (email/password or Google).
3. Dashboard — overview of tools.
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

## Design

Visual system: monochrome, Geist typography, generous whitespace, subtle borders. Design tokens and rules in `DESIGN.md`; product context in `PRODUCT.md`.

## License

Private project. All rights reserved.