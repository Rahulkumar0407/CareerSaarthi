# CareerSaarthi

> A guided route from where you are to the role you want.

CareerSaarthi is a Next.js monolith that turns your current experience into a credible application.
One shared profile drives six tools — the résumé, the interview and the job search stop
disagreeing with each other.

- **Résumé Builder** — six templates, live preview, print or PDF.
- **Résumé Analyzer** — match score and missing keywords against a real job description.
- **Mock Interview** — voice or code, behavioural, domain, DSA and system design, with scored feedback.
- **Job Explorer** — live listings from Adzuna, saved to your profile, with salary only when disclosed.
- **LinkedIn Review** — headline, about and experience rewritten from a profile PDF.
- **Career Roadmap** — staged plan with skills, milestones and learning resources.

## Stack

- Next.js 16 (App Router) + React 19 + TypeScript
- Tailwind CSS v4 + shadcn/ui
- Supabase (profiles, résumés, interviews, roadmaps)
- Adzuna (live job listings)
- OpenRouter / Gemini (analysis and interview feedback)
- Google Sans Flex (product type) · Playfair Display (résumé documents only)

## Run it

```bash
npm install
cp .env.example .env   # fill in the values
npm run dev            # http://localhost:4000
```

```bash
npm run typecheck      # tsc --noEmit
npm run lint           # eslint .
npm run build          # production build
npm start              # http://localhost:4000
```

## Environment

See `.env.example`. Required keys: `NEXT_PUBLIC_API_BASE_URL`, `NEXT_PUBLIC_GOOGLE_CLIENT_ID`,
`NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `SUPABASE_URL`,
`SUPABASE_SERVICE_ROLE_KEY`, `JWT_SECRET`, `OPENROUTER_API_KEY`, `ADZUNA_APP_ID`,
`ADZUNA_APP_KEY`, `GEMINI_API_KEY_1`.

## Screenshots

### Desktop

| Landing | Dashboard |
|---|---|
| ![Landing](./screenshots/after/final-01-landing.png) | ![Dashboard](./screenshots/after/final-02-dashboard.png) |

| Résumé Builder | Résumé Analyzer |
|---|---|
| ![Résumé Builder](./screenshots/after/final-04-resume-builder.png) | ![Résumé Analyzer](./screenshots/after/final-05-resume-analyzer.png) |

| Résumé Preview | Interview Prep |
|---|---|
| ![Résumé Preview](./screenshots/after/final-06-resume-preview.png) | ![Interview Prep](./screenshots/after/final-07-interview-prep.png) |

| Interview History | Career Roadmap |
|---|---|
| ![Interview History](./screenshots/after/final-08-interview-history.png) | ![Career Roadmap](./screenshots/after/final-09-career-explorer.png) |

| Job Explorer | LinkedIn Review |
|---|---|
| ![Job Explorer](./screenshots/after/final-10-job-explorer.png) | ![LinkedIn Review](./screenshots/after/final-11-linkedin-optimizer.png) |

| Sign in | Job details |
|---|---|
| ![Sign in](./screenshots/after/final-12-signin.png) | ![Job details](./screenshots/after/final-13-job-details.png) |

### Mobile

| Landing | Dashboard | Job Explorer |
|---|---|---|
| ![Landing mobile](./screenshots/after/final-m-01-landing.png) | ![Dashboard mobile](./screenshots/after/final-m-02-dashboard.png) | ![Job Explorer mobile](./screenshots/after/final-m-10-job-explorer.png) |

### Dark mode

| Landing | Dashboard |
|---|---|
| ![Landing dark](./screenshots/after/final-dark-landing.png) | ![Dashboard dark](./screenshots/after/final-dark-dashboard.png) |

## Design

The visual system is a monochrome field guide: black ink on white paper, real archival survey maps
in grayscale, one plotted route line, and a single black pill for the primary action. There are no
gradients, no invented testimonials and no invented metrics. Every score is generated from your
inputs and labelled with what it measured.

- Design tokens and rules: [`DESIGN.md`](./DESIGN.md)
- Product context: [`PRODUCT.md`](./PRODUCT.md)
- Full design document: [`DESIGN.md`](./DESIGN.md)

## Image credits

Archival imagery used on the landing page:

- USGS topographic map, Berkeley Hills, 1900 (public domain) — Wikimedia Commons
- USGS topographic map, Kaweah River (public domain) — Wikimedia Commons
- Wild T2 theodolite, 1968 (public domain) — Queensland State Archives
- Vernier compass with telescope (CC0) — Smithsonian
- Surveying instrument, Carl Zeiss (CC0) — Daderot / Röntgen-Gedächtnisstätte

## Honesty

CareerSaarthi never presents generated or sample data as measured truth. Résumé match scores,
interview scores and LinkedIn reviews are produced from your inputs and are labelled as generated.
Live job listings come from the Adzuna directory; salary is shown only when the listing discloses it.
No testimonials, customer logos, user counts or outcome statistics are invented.
