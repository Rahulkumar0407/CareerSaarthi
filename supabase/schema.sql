-- CareerSaarthi — Supabase schema
-- Paste this entire file into: Supabase Dashboard -> SQL Editor -> New query -> Run
-- Safe to re-run: uses IF NOT EXISTS.

create extension if not exists "pgcrypto";

-- ── users ────────────────────────────────────────────────────────────────────
create table if not exists public.users (
  id uuid primary key default gen_random_uuid(),
  email text not null unique,
  password text,
  first_name text,
  last_name text,
  google_id text,
  profile_picture text,
  created_at timestamptz not null default now()
);

-- ── profiles ─────────────────────────────────────────────────────────────────
create table if not exists public.profiles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null unique references public.users(id) on delete cascade,
  full_name text,
  email text,
  profile_picture_url text,
  career_goals text,
  "current_role" text,
  experience_level text default 'entry',
  industry text,
  skills jsonb not null default '[]'::jsonb,
  certifications jsonb not null default '[]'::jsonb,
  education jsonb,
  preferred_learning_style text default 'visual',
  availability_hours_per_week numeric,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- ── resumes ──────────────────────────────────────────────────────────────────
create table if not exists public.resumes (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.users(id) on delete cascade,
  title text,
  template text default 'modern',
  personal_info jsonb,
  summary text,
  experience jsonb,
  education jsonb,
  skills jsonb,
  certifications jsonb,
  file_url text,
  ai_score numeric,
  ai_suggestions jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- ── resume_analyses ──────────────────────────────────────────────────────────
create table if not exists public.resume_analyses (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.users(id) on delete cascade,
  file_name text,
  job_description text,
  match_score numeric default 0,
  missing_keywords jsonb,
  improvement_suggestions jsonb,
  suitable_roles jsonb,
  analysis_date timestamptz,
  created_at timestamptz not null default now()
);

-- ── career_roadmaps ──────────────────────────────────────────────────────────
create table if not exists public.career_roadmaps (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.users(id) on delete cascade,
  title text,
  career_goal text,
  timeline_months numeric,
  milestones jsonb,
  progress_percentage numeric default 0,
  ai_generated boolean default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- ── interview_sessions ───────────────────────────────────────────────────────
create table if not exists public.interview_sessions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.users(id) on delete cascade,
  interview_type text,
  custom_role text default '',
  config jsonb default '{}'::jsonb,
  overall_score numeric default 0,
  scores jsonb default '{}'::jsonb,
  patterns_asked jsonb default '[]'::jsonb,
  conversation jsonb default '[]'::jsonb,
  transcript jsonb default '[]'::jsonb,
  feedback jsonb,
  problems jsonb default '[]'::jsonb,
  strengths jsonb default '[]'::jsonb,
  weak_points jsonb default '[]'::jsonb,
  suggestions jsonb default '[]'::jsonb,
  time_taken numeric default 0,
  questions_attempted int default 0,
  questions_total int default 0,
  status text default 'completed',
  cheat_penalty numeric default 0,
  completed_at timestamptz default now(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- ── saved_jobs ───────────────────────────────────────────────────────────────
create table if not exists public.saved_jobs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.users(id) on delete cascade,
  job_id text not null,
  job_title text,
  company_name text,
  location text,
  job_url text,
  description text,
  created_at timestamptz not null default now(),
  unique (user_id, job_id)
);

-- ── interview_patterns ───────────────────────────────────────────────────────
create table if not exists public.interview_patterns (
  id uuid primary key default gen_random_uuid(),
  category text,
  name text,
  slug text not null unique,
  difficulty text,
  description text,
  examples jsonb,
  tips jsonb,
  created_at timestamptz not null default now()
);

-- ── indexes ──────────────────────────────────────────────────────────────────
create index if not exists idx_profiles_user_id on public.profiles(user_id);
create index if not exists idx_resumes_user_id on public.resumes(user_id);
create index if not exists idx_resume_analyses_user_id on public.resume_analyses(user_id);
create index if not exists idx_career_roadmaps_user_id on public.career_roadmaps(user_id);
create index if not exists idx_interview_sessions_user_id on public.interview_sessions(user_id);
create index if not exists idx_saved_jobs_user_id on public.saved_jobs(user_id);

-- ── permissions ──────────────────────────────────────────────────────────────
-- Ensure the service role (used by the server) can read/write all tables.
-- (Newer Supabase projects may create tables without default grants.)
grant usage on schema public to service_role, anon, authenticated;
grant all privileges on all tables in schema public to service_role;
grant all privileges on all sequences in schema public to service_role;
alter default privileges in schema public grant all on tables to service_role;
alter default privileges in schema public grant all on sequences to service_role;

-- Disable RLS on these tables (the app accesses them via the service-role key).
alter table public.users disable row level security;
alter table public.profiles disable row level security;
alter table public.resumes disable row level security;
alter table public.resume_analyses disable row level security;
alter table public.career_roadmaps disable row level security;
alter table public.interview_sessions disable row level security;
alter table public.saved_jobs disable row level security;
alter table public.interview_patterns disable row level security;

-- NOTE: Storage bucket "profile-pictures" must be created manually:
--   Supabase Dashboard -> Storage -> New bucket -> name "profile-pictures" -> Public.
-- Row Level Security is left disabled because the app accesses Supabase
-- through the service-role key on the server. Do NOT expose the service-role
-- key to the browser.