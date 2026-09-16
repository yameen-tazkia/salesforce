# Database schema

Source of truth: `supabase/migrations/0001_schema.sql` (tables) and `0002_rls.sql` (policies). TypeScript mirror: `modules/core/types.ts`. Column names are snake_case of the TypeScript field names; the Supabase adapter converts automatically.

## Content tables (readable by all authenticated users; written by the seed with the service role)

| Table | Purpose | Key fields |
|---|---|---|
| `certifications` | Credential catalogue | id, name, short_name, slug, status (active/coming_soon/archived), prerequisite, official_guide_url |
| `exam_versions` | Versioned blueprints | certification_id, version_name, release, effective/retirement dates, passing_score, question_count, unscored_question_count, time_limit_minutes, status, source_url, last_verified_at |
| `exam_domains` | Domains with weighting | exam_version_id, name, slug, weight, display_order |
| `exam_objectives` | Objectives per domain | exam_domain_id, exam_version_id, name, description, display_order, source (official/derived), source_url, last_verified_at |
| `topics` | Topics per objective | exam_objective_id, exam_domain_id, exam_version_id, name, slug, description, keywords (jsonb) |
| `resources` | Learning resources | source, source_type, url, certification/version/domain/objective/topic ids, release_version, published_at, last_verified_at, authority (tier1/2/3), trackable, course_name |
| `knowledge_items` | Knowledge Hub items | title, summary, topic, product, source_url, source_type, authority, release_version, published_at, last_verified_at, exam_relevance, consultant_relevance, content_hash, topic_ids |
| `release_updates` | Salesforce Radar entries | what_changed, why_it_matters, who_is_affected, exam/consultant/business relevance, action_required, source, release, last_verified_at |
| `source_sync_runs` | Ingestion runs | source, status, started/finished, items_seen/changed, error |
| `practice_questions` | Question bank | certification/version/domain/objective/topic ids, question_type, difficulty, scenario, question, options (jsonb), correct_option_ids, explanation, distractor_explanations, exam_clue, consultant_insight, source_refs, generated_by, review_status |
| `flashcards` | Cards | ids as above, front, back, difficulty, source, source_url |

`practice_options` is normalised inside `practice_questions.options` for Phase 1.

## User tables (row-level security: `user_id = auth.uid()`)

| Table | Purpose |
|---|---|
| `users`, `user_settings` | Profile; display name, daily goal, preferred session length, theme |
| `user_certifications` | Status, exam version the learner is attached to, target exam date |
| `practice_attempts` | A practice batch, session batch or mock exam: question_ids, current_index, flagged ids, time limit, summary (jsonb) |
| `practice_answers` | One row per answered question: selected options, is_correct, confidence (1–5), time spent |
| `flashcard_states` | Current SM-2 state per card (interval, ease, repetitions, lapses, next_review_at) |
| `flashcard_reviews` | Review history |
| `study_sessions` | Generated sessions: duration, type, mode, topic_ids, items (jsonb), performance_summary |
| `study_recommendations` | Persisted top recommendations with priority_score, reason(s), duration, activity |
| `study_plans`, `study_plan_items` | Reserved for persisted plan snapshots (plan is computed today) |
| `study_logs` | Time-on-topic events (learn, review, resource, flashcards, mock_exam) |
| `user_topic_mastery` | Persisted mastery per topic (see study-engine.md) |
| `user_domain_mastery` | Persisted aggregate per domain |
| `readiness_snapshots` | One per day for the readiness trend |
| `notes` | Personal notes with `links` (certification, domain, objective, topic, resource, question, release update) |
| `saved_items` | Bookmarks (question, resource, flashcard, topic, knowledge item, release update) |
| `resource_progress` | Trackable resources (Focus on Force modules): status, notes, completed_at |

## Applying

```bash
# Supabase CLI
supabase db push            # applies supabase/migrations
NEXT_PUBLIC_SUPABASE_URL=… SUPABASE_SERVICE_ROLE_KEY=… npm run db:seed
```

The seed is idempotent: it upserts every content row and removes content rows no longer present in `data/seed`.
