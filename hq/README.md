# Salesforce Intelligence HQ

Personal Salesforce learning, certification, knowledge and consulting intelligence platform. **Phase 1 = Certification HQ**, first certification **Salesforce Certified Agentforce Service Consultant**.

It behaves like an intelligent certification coach: assess → identify gaps → recommend → learn → practise → measure → reassess → recommend the next topic. Open the app and you immediately see where you stand, where you are weak, and what to study next and why.

## Quick start (local mode, no services required)

```bash
cd hq
npm install
npm run dev          # http://localhost:3200
```

Progress is stored in `hq/.data/hq-local.json`. Content (blueprint, questions, flashcards, resources) ships in `data/seed`.

**GitHub Codespaces:** choose the "HQ" dev container when creating the codespace (`.devcontainer/hq`), then `cd hq && npm run dev` and open the forwarded port 3200. For the most reliable experience in a codespace use `npm run preview` (production build + server); Next.js dev mode can occasionally report a stale server action after a recompile, which a page reload clears.

### Optional services (`.env.local`, see `.env.example`)

| Variable | Enables |
|---|---|
| `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Supabase mode: Postgres + Auth + RLS (apply `supabase/migrations`, then `npm run db:seed` with `SUPABASE_SERVICE_ROLE_KEY`) |
| `ANTHROPIC_API_KEY` (+ `HQ_AI_MODEL`) | Ask HQ (server-side Claude provider) |
| `HQ_LOCAL_USER_NAME` | Display name in local mode |

## Scripts

```bash
npm run dev        # dev server on :3200
npm run build      # production build (standalone output)
npm run start      # production server
npm run typecheck  # strict TypeScript
npm run lint       # next lint
npm test           # vitest — engine tests
npm run check      # typecheck + lint + test + build
npm run db:seed    # load content into Supabase (service role)
```

## What's inside

| Area | Route |
|---|---|
| Home dashboard | `/` |
| Certification HQ | `/certifications` |
| Certification workspace | `/certifications/agentforce-service-consultant` → Overview · Blueprint · Study Plan · Practice · Mock Exams · Flashcards · Weak Areas · Resources, plus `/domains/[id]` and `/topics/[id]` |
| Knowledge Hub, Salesforce Radar, Consultant Mode (foundations) | `/knowledge`, `/radar`, `/consultant` |
| Ask HQ | `/ask` |
| Notes, Saved, Settings | `/notes`, `/saved`, `/settings` |

## Documentation

- [Product spec](docs/product-spec.md)
- [Architecture](docs/architecture.md)
- [Database schema](docs/database-schema.md)
- [Design system](docs/design-system.md)
- [Study engine](docs/study-engine.md)
- [AI architecture](docs/ai-architecture.md)
- [Roadmap](docs/roadmap.md)

## Content integrity

All practice questions are original, written from the exam objectives and Salesforce product behaviour. No Salesforce exam questions, exam dumps or third-party question banks (including Focus on Force) are reproduced. Exam structure comes from the official exam guide; objective wording is currently marked `derived` pending verification (the Blueprint page says so).
