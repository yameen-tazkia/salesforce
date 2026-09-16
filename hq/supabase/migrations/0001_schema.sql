-- ---------------------------------------------------------------------------
-- Salesforce Intelligence HQ — Supabase schema (Phase 1: Certification HQ)
--
-- Columns are snake_case versions of the TypeScript field names in
-- hq/modules/core/types.ts. Arrays and objects are jsonb. Content tables are
-- readable by any authenticated user and writable only by the service role;
-- user tables are protected by row-level security on user_id.
-- ---------------------------------------------------------------------------

create extension if not exists "pgcrypto";

-- Content -------------------------------------------------------------------

create table if not exists certifications (
  id text primary key,
  name text not null,
  short_name text not null,
  slug text not null unique,
  description text not null default '',
  status text not null check (status in ('active','coming_soon','archived')),
  prerequisite text,
  official_guide_url text,
  display_order int not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists exam_versions (
  id text primary key,
  certification_id text not null references certifications(id) on delete cascade,
  version_name text not null,
  release text not null,
  effective_date timestamptz,
  retirement_date timestamptz,
  passing_score numeric not null,
  question_count int not null,
  unscored_question_count int not null default 0,
  time_limit_minutes int not null,
  status text not null check (status in ('current','upcoming','retired')),
  source_url text,
  last_verified_at timestamptz,
  notes text
);
create index if not exists exam_versions_cert_idx on exam_versions(certification_id);

create table if not exists exam_domains (
  id text primary key,
  exam_version_id text not null references exam_versions(id) on delete cascade,
  name text not null,
  slug text not null,
  weight numeric not null,
  display_order int not null default 0,
  description text not null default ''
);
create index if not exists exam_domains_version_idx on exam_domains(exam_version_id);

create table if not exists exam_objectives (
  id text primary key,
  exam_domain_id text not null references exam_domains(id) on delete cascade,
  exam_version_id text not null references exam_versions(id) on delete cascade,
  name text not null,
  description text not null default '',
  display_order int not null default 0,
  source text not null check (source in ('official','derived')),
  source_url text,
  last_verified_at timestamptz
);
create index if not exists exam_objectives_domain_idx on exam_objectives(exam_domain_id);

create table if not exists topics (
  id text primary key,
  exam_objective_id text not null references exam_objectives(id) on delete cascade,
  exam_domain_id text not null references exam_domains(id) on delete cascade,
  exam_version_id text not null references exam_versions(id) on delete cascade,
  name text not null,
  slug text not null,
  description text not null default '',
  keywords jsonb not null default '[]'::jsonb,
  display_order int not null default 0
);
create index if not exists topics_domain_idx on topics(exam_domain_id);

create table if not exists resources (
  id text primary key,
  title text not null,
  description text not null default '',
  source text not null,
  source_type text not null,
  url text,
  certification_id text references certifications(id) on delete set null,
  exam_version_id text references exam_versions(id) on delete set null,
  domain_id text references exam_domains(id) on delete set null,
  objective_id text references exam_objectives(id) on delete set null,
  topic_id text references topics(id) on delete set null,
  release_version text,
  published_at timestamptz,
  last_verified_at timestamptz,
  authority text not null check (authority in ('tier1_official','tier2_trusted','tier3_personal')),
  trackable boolean not null default false,
  course_name text,
  display_order int not null default 0
);

create table if not exists knowledge_items (
  id text primary key,
  title text not null,
  summary text not null default '',
  topic text not null,
  product text not null,
  source_url text,
  source_type text not null,
  authority text not null,
  release_version text,
  published_at timestamptz,
  last_verified_at timestamptz,
  exam_relevance text not null,
  consultant_relevance text not null,
  content_hash text,
  topic_ids jsonb not null default '[]'::jsonb
);

create table if not exists release_updates (
  id text primary key,
  title text not null,
  product text not null,
  release text not null,
  what_changed text not null,
  why_it_matters text not null,
  who_is_affected text not null default '',
  exam_relevance text not null,
  consultant_relevance text not null,
  business_relevance text not null,
  action_required text,
  source_url text,
  source_type text not null,
  authority text not null,
  published_at timestamptz,
  last_verified_at timestamptz,
  topic_ids jsonb not null default '[]'::jsonb
);

create table if not exists source_sync_runs (
  id text primary key,
  source text not null,
  status text not null,
  started_at timestamptz not null,
  finished_at timestamptz,
  items_seen int not null default 0,
  items_changed int not null default 0,
  error text
);

create table if not exists practice_questions (
  id text primary key,
  certification_id text not null references certifications(id) on delete cascade,
  exam_version_id text not null references exam_versions(id) on delete cascade,
  domain_id text not null references exam_domains(id) on delete cascade,
  objective_id text not null references exam_objectives(id) on delete cascade,
  topic_id text not null references topics(id) on delete cascade,
  question_type text not null check (question_type in ('multiple_choice','multiple_select')),
  difficulty text not null check (difficulty in ('easy','medium','hard')),
  scenario text not null,
  question text not null,
  options jsonb not null,
  correct_option_ids jsonb not null,
  explanation text not null,
  distractor_explanations jsonb not null default '{}'::jsonb,
  exam_clue text not null default '',
  consultant_insight text not null default '',
  source_refs jsonb not null default '[]'::jsonb,
  generated_by text not null check (generated_by in ('human','ai')),
  review_status text not null check (review_status in ('draft','reviewed','approved','rejected')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists practice_questions_topic_idx on practice_questions(topic_id);
create index if not exists practice_questions_version_idx on practice_questions(exam_version_id);

-- practice_options is normalised inside practice_questions.options (jsonb) for
-- Phase 1; a relational table can be introduced when AI generation lands.

create table if not exists flashcards (
  id text primary key,
  certification_id text not null references certifications(id) on delete cascade,
  exam_version_id text not null references exam_versions(id) on delete cascade,
  domain_id text not null references exam_domains(id) on delete cascade,
  objective_id text not null references exam_objectives(id) on delete cascade,
  topic_id text not null references topics(id) on delete cascade,
  front text not null,
  back text not null,
  difficulty text not null,
  source text not null default '',
  source_url text
);
create index if not exists flashcards_topic_idx on flashcards(topic_id);

-- Users ---------------------------------------------------------------------

create table if not exists users (
  id uuid primary key references auth.users(id) on delete cascade,
  email text,
  name text not null,
  created_at timestamptz not null default now()
);

create table if not exists user_settings (
  user_id uuid primary key references auth.users(id) on delete cascade,
  display_name text not null,
  daily_study_minutes int not null default 30,
  preferred_session_minutes int not null default 30,
  theme text not null default 'system',
  updated_at timestamptz not null default now()
);

create table if not exists user_certifications (
  user_id uuid not null references auth.users(id) on delete cascade,
  certification_id text not null references certifications(id) on delete cascade,
  exam_version_id text not null references exam_versions(id),
  status text not null,
  target_exam_date timestamptz,
  started_at timestamptz,
  completed_at timestamptz,
  updated_at timestamptz not null default now(),
  primary key (user_id, certification_id)
);

create table if not exists practice_attempts (
  id text primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  certification_id text not null references certifications(id) on delete cascade,
  exam_version_id text not null references exam_versions(id),
  mode text not null check (mode in ('practice','mock_exam','session')),
  question_ids jsonb not null default '[]'::jsonb,
  current_index int not null default 0,
  flagged_question_ids jsonb not null default '[]'::jsonb,
  time_limit_minutes int,
  session_id text,
  started_at timestamptz not null,
  completed_at timestamptz,
  summary jsonb
);
create index if not exists practice_attempts_user_idx on practice_attempts(user_id, certification_id);

create table if not exists practice_answers (
  id text primary key,
  attempt_id text not null references practice_attempts(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  question_id text not null references practice_questions(id) on delete cascade,
  topic_id text not null references topics(id) on delete cascade,
  domain_id text not null references exam_domains(id) on delete cascade,
  difficulty text not null,
  selected_option_ids jsonb not null default '[]'::jsonb,
  is_correct boolean not null,
  confidence int check (confidence between 1 and 5),
  time_spent_seconds int not null default 0,
  answered_at timestamptz not null
);
create index if not exists practice_answers_user_topic_idx on practice_answers(user_id, topic_id);
create index if not exists practice_answers_attempt_idx on practice_answers(attempt_id);

create table if not exists flashcard_states (
  user_id uuid not null references auth.users(id) on delete cascade,
  flashcard_id text not null references flashcards(id) on delete cascade,
  topic_id text not null,
  interval_days numeric not null default 0,
  ease_factor numeric not null default 2.5,
  repetitions int not null default 0,
  lapses int not null default 0,
  last_rating text,
  last_reviewed_at timestamptz,
  next_review_at timestamptz not null,
  primary key (user_id, flashcard_id)
);

create table if not exists flashcard_reviews (
  id text primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  flashcard_id text not null references flashcards(id) on delete cascade,
  topic_id text not null,
  rating text not null,
  reviewed_at timestamptz not null,
  interval_days numeric not null,
  ease_factor numeric not null,
  next_review_at timestamptz not null
);
create index if not exists flashcard_reviews_user_idx on flashcard_reviews(user_id, reviewed_at);

create table if not exists study_sessions (
  id text primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  certification_id text not null references certifications(id) on delete cascade,
  exam_version_id text not null references exam_versions(id),
  duration_minutes int not null,
  session_type text not null,
  mode text not null,
  topic_ids jsonb not null default '[]'::jsonb,
  items jsonb not null default '[]'::jsonb,
  started_at timestamptz not null,
  completed_at timestamptz,
  performance_summary jsonb
);
create index if not exists study_sessions_user_idx on study_sessions(user_id, started_at);

create table if not exists study_recommendations (
  id text primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  certification_id text not null references certifications(id) on delete cascade,
  exam_version_id text not null references exam_versions(id),
  topic_id text not null references topics(id) on delete cascade,
  domain_id text not null,
  priority_score numeric not null,
  reason text not null,
  reasons jsonb not null default '[]'::jsonb,
  recommended_duration int not null,
  recommended_activity text not null,
  generated_at timestamptz not null,
  completed_at timestamptz
);
create index if not exists study_recommendations_user_idx on study_recommendations(user_id, generated_at);

-- study_plans / study_plan_items: the adaptive plan is computed, not stored.
-- These tables exist so a persisted plan snapshot can be added later.
create table if not exists study_plans (
  id text primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  certification_id text not null references certifications(id) on delete cascade,
  phase text not null,
  generated_at timestamptz not null
);
create table if not exists study_plan_items (
  id text primary key,
  plan_id text not null references study_plans(id) on delete cascade,
  topic_id text not null,
  priority_score numeric not null,
  recommended_activity text not null,
  recommended_duration int not null
);

create table if not exists study_logs (
  id text primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  certification_id text not null references certifications(id) on delete cascade,
  topic_id text references topics(id) on delete set null,
  domain_id text,
  kind text not null,
  minutes numeric not null,
  session_id text,
  at timestamptz not null
);
create index if not exists study_logs_user_idx on study_logs(user_id, at);

create table if not exists user_topic_mastery (
  user_id uuid not null references auth.users(id) on delete cascade,
  topic_id text not null references topics(id) on delete cascade,
  domain_id text not null,
  exam_version_id text not null,
  mastery_score numeric not null default 0,
  accuracy numeric,
  confidence numeric,
  questions_attempted int not null default 0,
  questions_correct int not null default 0,
  questions_incorrect int not null default 0,
  recent_accuracy numeric,
  last_practiced_at timestamptz,
  last_studied_at timestamptz,
  study_time_minutes numeric not null default 0,
  difficulty_performance jsonb not null default '{}'::jsonb,
  streak int not null default 0,
  review_due_at timestamptz,
  updated_at timestamptz not null default now(),
  primary key (user_id, topic_id)
);

create table if not exists user_domain_mastery (
  user_id uuid not null references auth.users(id) on delete cascade,
  exam_domain_id text not null references exam_domains(id) on delete cascade,
  exam_version_id text not null,
  mastery_score numeric not null default 0,
  accuracy numeric,
  confidence numeric,
  questions_attempted int not null default 0,
  questions_correct int not null default 0,
  questions_incorrect int not null default 0,
  topics_covered int not null default 0,
  topics_total int not null default 0,
  last_practiced_at timestamptz,
  updated_at timestamptz not null default now(),
  primary key (user_id, exam_domain_id)
);

create table if not exists readiness_snapshots (
  id text primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  certification_id text not null references certifications(id) on delete cascade,
  exam_version_id text not null,
  readiness_score numeric not null,
  accuracy numeric,
  questions_answered int not null default 0,
  at timestamptz not null
);
create index if not exists readiness_snapshots_user_idx on readiness_snapshots(user_id, certification_id, at);

create table if not exists notes (
  id text primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  title text not null,
  body text not null default '',
  kind text not null,
  links jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists notes_user_idx on notes(user_id, updated_at);

create table if not exists saved_items (
  id text primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  item_type text not null,
  item_id text not null,
  created_at timestamptz not null default now(),
  unique (user_id, item_type, item_id)
);

create table if not exists resource_progress (
  user_id uuid not null references auth.users(id) on delete cascade,
  resource_id text not null references resources(id) on delete cascade,
  status text not null default 'not_started',
  notes text not null default '',
  completed_at timestamptz,
  updated_at timestamptz not null default now(),
  primary key (user_id, resource_id)
);
