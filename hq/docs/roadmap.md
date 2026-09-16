# Roadmap

## Done — Phase 1: Certification HQ

Application shell, design system, data model (local + Supabase), engines with tests, Agentforce Service Consultant blueprint (8 domains, 27 objectives, 50 topics), 66 original scenario questions, 61 flashcards, resources with source metadata, Focus on Force progress tracking, adaptive study plan, sessions, practice, mock exams, weak areas, notes, saved, settings, Ask HQ (when configured), Knowledge Hub and Radar foundations, docs and CI.

## Verification tasks (do first)

1. Open the official exam guide and verify domain names and weightings, question counts, time, pass mark and prerequisite in `data/seed/blueprint.ts`. Set `lastVerifiedAt` on the exam version.
2. Replace derived objective wording with the official wording where it exists; set `source: "official"` and `lastVerifiedAt`. The Blueprint page warns until this is done.
3. Verify resource URLs (Help article deep links, Trailhead trailmixes) and set `lastVerifiedAt`.
4. Review the question bank for accuracy against current product behaviour (all questions are `reviewStatus: "reviewed"`; promote to `approved` after review).

## Next

- **Content depth:** grow the bank to 150+ questions (at least 3 per topic, balanced by difficulty), more hard multi-select scenarios, flashcards to 3–4 per topic.
- **Supabase go-live:** apply migrations, run the seed, sign in, verify RLS with a second account; add a nightly readiness snapshot job.
- **Progress analytics page:** accuracy trend by difficulty, time-of-day performance, session length vs performance ("this user performs better after 30-minute sessions").
- **Knowledge Hub ingestion:** official feeds/RSS where permitted, `source_sync_runs`, content hashes, exam/consultant relevance classification via `AIService`.
- **Salesforce Radar:** release notes ingestion → release intelligence cards → notifications in the top bar.
- **AI question generation** with review workflow and source validation.
- **Ask HQ retrieval** over ingested content with citations, plus "explain this question" inline.
- **Second certification** (Agentforce Sales Consultant or Advanced Administrator) to prove the data-only path.
- **Consultant Mode** and, later, the business intelligence layer.

## Known limitations

- Objectives are derived and unverified (see above).
- The Supabase adapter is written but untested against a live project from this environment.
- Global search covers navigation, certifications, domains, topics and actions; semantic search over knowledge and notes is not implemented.
- Google Fonts are loaded at runtime; offline environments fall back to the system font stack.
