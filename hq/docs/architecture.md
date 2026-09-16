# Architecture

## Where HQ lives

`hq/` is a third Next.js application in the repository, a sibling of `platform/` (public, static) and `taip/` (internal account intelligence). It shares their conventions (Next.js 14 App Router, React 18, strict TypeScript, Tailwind 3, thin routes over framework-free modules) but has its own design system, data model and persistence because its domain (personal learning intelligence) and persistence needs are different. Nothing in `platform/` or `taip/` was modified.

## Layers

```
hq/
├── app/                      Routes only (App Router). Server components by default.
│   ├── (app)/                Authenticated shell: home, certifications/[slug]/…, knowledge, radar, consultant, ask, notes, saved, settings
│   ├── api/ai/ask            Server-side AI endpoint (Ask HQ)
│   ├── auth/, login/         Supabase Auth (active only when configured)
│   └── actions.ts            Server actions — thin wrappers over services, revalidate paths
├── components/
│   ├── ui/                   shadcn-style primitives (button, card, badge, progress, dialog, dropdown, tooltip, inputs, misc)
│   ├── layout/               AppShell, Sidebar, Topbar, CommandPalette, HqMark
│   ├── certification/        CertHeader, CertificationCard, DomainCard, TopicRow, ReadinessRing, MasteryBar, TargetDateForm
│   ├── study/                TodaysFocus, RecommendationList, SessionStarter, SessionRunner, FlashcardDeck, LogStudyButton
│   ├── practice/             PracticeRunner, ExamRunner (+ExamTimer), QuestionCard (AnswerOption, Explanation), ConfidenceSelector, Start*Button
│   ├── analytics/            TrendChart, HBars, CalibrationBars (dependency-free SVG)
│   ├── knowledge/            ResourceCard, SaveButton, AskHq
│   └── notes/                NoteEditor
├── modules/
│   ├── core/types.ts         The domain model (mirrors the SQL schema 1:1)
│   ├── data/                 DataStore contract + LocalStore (JSON file) + SupabaseStore (Postgres) + factory
│   ├── engine/               Pure, tested engines (see docs/study-engine.md)
│   ├── services/             Orchestration: load context, run engines, persist activity
│   ├── auth/                 Current user resolution (local single user or Supabase Auth)
│   └── ai/                   AIProvider abstraction, ClaudeProvider, AIService (see docs/ai-architecture.md)
├── data/seed/                Content seed: blueprint, questions, flashcards, resources, knowledge
├── supabase/migrations/      Postgres schema + row-level security
├── scripts/seed-supabase.ts  Loads the content seed into Supabase (service role)
├── lib/                      utils, nav model, note kinds, per-request context cache
└── docs/                     This documentation set
```

**Dependency direction:** `app → components → services → engine/data → core`. Engines never import Next.js, the store or React; they take plain data and return plain data, which is why they are unit-tested in isolation.

## Request flow

1. A page under `certifications/[slug]` calls `getCertificationContext(slug)` (`lib/server/context.ts`), cached per request with React `cache()` so layout and page share one load.
2. `loadCertificationContext` (`modules/services/certification-service.ts`) loads content and user state from the store, recomputes topic mastery from evidence (answers + study logs), aggregates domains, then runs Readiness, Recommendation, Phase, Calibration and Next-Action engines. The result is one `CertificationContext` object the page renders from.
3. Mutations go through server actions → services. Services write rows (answers, sessions, logs, flashcard states, notes…) and call `persistProgress`, which upserts `user_topic_mastery`, `user_domain_mastery`, a daily `readiness_snapshots` row and the top-10 `study_recommendations`, then the action revalidates the affected paths.

Mastery is therefore **derived from evidence on read and persisted on write**. Persisted rows exist for reporting, the Supabase API and history; they are never the source of truth, which keeps recency decay correct and avoids drift.

## Persistence modes

| Mode | When | Content | User state | Auth |
|---|---|---|---|---|
| Local | No Supabase env vars | Loaded from `data/seed` on boot | `hq/.data/hq-local.json` (gitignored) | Single user (`HQ_LOCAL_USER_NAME`) |
| Supabase | `NEXT_PUBLIC_SUPABASE_URL` + `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Postgres tables loaded by `npm run db:seed` | Postgres with RLS | Supabase Auth (password or magic link), middleware guard |

Both implement the same `DataStore` contract (`modules/data/store.ts`): generic `list / get / insert / upsert / update / remove / replaceAll` over a typed collection registry. Table names equal collection names; columns are snake_case versions of the TypeScript fields; arrays and objects are jsonb. The Supabase adapter has not been exercised against a live project in this environment (no credentials); the local adapter has been exercised end to end.

## Adding a certification

1. Add a `Certification` row (status `active`), an `ExamVersion`, its `ExamDomain`s (weights sum to 100), `ExamObjective`s and `Topic`s to `data/seed/blueprint.ts` (or the database).
2. Add questions with `q({...})` (`data/seed/question-helper.ts` validates topic ids, correct options and distractor explanations), flashcards and resources tagged with the new ids.
3. Nothing in `app/`, `components/`, `modules/engine` or `modules/services` changes. Navigation, search entries, cards and the workspace derive from data.

## Exam versioning

A user's progress is attached to the `examVersionId` on `user_certifications`. When a new version becomes `current`, the header warns that the learner's version is older and to review the blueprint. Domains, objectives, topics, questions and flashcards are all keyed by exam version, so two versions can coexist.

## Future boundaries reserved

- `knowledge_items`, `release_updates`, `source_sync_runs` tables and the Knowledge Hub / Radar pages.
- `AIService.draftQuestion` returns drafts with `reviewStatus: "draft"`; a review workflow can be added without changing the question model.
- `study_plans` / `study_plan_items` tables exist for persisted plan snapshots if ever needed (the plan is computed today).
- Consultant Mode and business intelligence get their own `modules/*` and routes; nothing in Certification HQ needs to change.
