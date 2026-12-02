# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Two confirmed audiences with different entry points:

- **Students and new graduates** in placement season, often on a phone, building a first résumé, practising interviews for the first time, and applying at volume under deadline pressure.
- **Career switchers** (roughly 25–40) comparing tools on desktop, changing roles or industries, who need evidence, efficiency and clear feedback rather than encouragement.

Both share one job: turn their current experience into a credible application and interview performance, without a coach.

## Product Purpose

CareerSaarthi is an AI career platform that guides a person from "where I am" to "the role I want". It builds and analyses résumés, runs voice and coding mock interviews with scored feedback, searches live jobs, audits LinkedIn profiles, and generates career roadmaps. Success means a user completes one meaningful career step per session and knows exactly what to do next.

## Positioning

One shared profile context drives every tool: the résumé, interview feedback, job matching, LinkedIn analysis and roadmap all reason from the same skills, goals and history, so advice stays consistent instead of each feature starting from zero. The product is a guide (Saarthi), not a dashboard of disconnected generators.

## Operating Context

Placement season and active job search; phone-first for students, desktop for switchers; résumé PDFs and job descriptions as input material; live job listings via Adzuna; voice-first interview practice; light and dark ambient conditions (daytime study, late-night applications).

## Capabilities and Constraints

Confirmed functionality: résumé builder with templates and preview, AI résumé analysis, mock interviews (behavioural, domain, DSA, system design, DBMS, case study) with voice and code, interview history and pattern analytics, job search and saved jobs, LinkedIn PDF analysis, career roadmaps, profile management, JWT + Google authentication, Supabase persistence, OpenRouter and Gemini proxies.

Constraints: real user data only from Supabase and Adzuna; AI output is generated, not verified; no analytics or outcome data exists; the product must run as one Next.js app with light and dark themes; mobile at 390px and desktop at 1440px are primary targets.

## Brand Commitments

- Canonical name: **CareerSaarthi**. Retire "CareerForge", "Forge Protocol" and "the Forge" from all shipped surfaces.
- Voice: a calm, direct guide. Encouraging without hype; never claims outcomes it cannot prove.
- The résumé output templates and the Saarthi wordmark are existing assets to preserve.

## Evidence on Hand

- No real testimonials, customer logos, outcome statistics, salary benchmarks or user counts exist.
- Invented proof must be removed: "Top 12%", "2.5x more recruiter DMs", "Boosts accuracy by 40%", fabricated testimonials, invented match scores and mock reports presented as real.
- Real inputs available: live Adzuna listings, user-entered profile data, uploaded résumés and job descriptions, and actual AI model output.
- Where demonstration data is needed, it must be authored at full fidelity and visibly labelled as sample data.

## Product Principles

1. **Honesty before polish.** Never present a generated or sample number as measured truth.
2. **One next step.** Every screen answers "what do I do now?", not "look at all these features".
3. **Guide, don't gatekeep.** Plain language, visible progress, recoverable mistakes.
4. **One system.** One type scale, one accent, one component language across every route and both themes.
5. **Phone-first for students, dense for switchers.** The same content, paced differently by context.

## Accessibility & Inclusion

WCAG 2.1 AA: body and placeholder text ≥ 4.5:1, large text ≥ 3:1, 44×44px minimum targets on touch, visible keyboard focus, no colour-only meaning, and both themes meeting the same contrast floor.
