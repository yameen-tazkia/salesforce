# Salesforce Intelligence HQ — Product Specification

**Status:** Phase 1 (Certification HQ) implemented · First certification: Salesforce Certified Agentforce Service Consultant
**Owner:** Yameen (Tazkia Intelligence) · **Location:** `hq/` in the `yameen-tazkia/salesforce` repository

## 1. Vision

Salesforce Intelligence HQ is a personal Salesforce learning, certification, knowledge and consulting intelligence platform. One place to prepare for certifications, track readiness, study concepts, practise consulting scenarios, take timed mock exams, build personal knowledge, follow Salesforce releases and eventually ask a source-grounded AI tutor.

It is not a quiz website. It is an **intelligent certification coach** whose core loop is:

ASSESS → IDENTIFY GAP → RECOMMEND → LEARN → PRACTISE → MEASURE → REASSESS → RECOMMEND NEXT TOPIC

The most important question the product answers, continuously, is **"What should I do next, and why?"**

## 2. Phases

| Phase | Scope | Status |
|---|---|---|
| 1 | **Certification HQ** with the Agentforce Service Consultant certification | Implemented |
| 2 | Knowledge Hub ingestion (Help, Trailhead, Architects, Release Notes), AI search | Foundation only |
| 3 | Salesforce Radar (release intelligence) | Foundation only |
| 4 | Ask HQ tutor at full depth, AI question generation with review workflow | Provider + service in place; Ask HQ works when an API key is configured |
| 5 | Consultant Mode (solution design, discovery, architecture) | Placeholder |
| 6 | Business intelligence layer (opportunities) | Not started; boundaries reserved |

## 3. Phase 1 capabilities (implemented)

### Certification HQ (`/certifications`)
- Certification cards: status, readiness %, questions, accuracy, study time, last studied, next recommended action, "Open certification". Inactive certifications show as Coming Soon; an "Add certification" card explains that new credentials are data.

### Certification workspace (`/certifications/[slug]`)
Header: certification name, exam version, target date (if set), overall readiness, questions completed, version-mismatch warning. Tabs: Overview · Blueprint · Study Plan · Practice · Mock Exams · Flashcards · Weak Areas · Resources.

- **Overview** — readiness ring and label, gap to pass mark, questions, accuracy, study time, streak, strongest and weakest domain, readiness trend, preparation phase, confidence-vs-accuracy calibration, Today's Focus, domain mastery cards, what-to-study-next ranking, risk areas.
- **Blueprint** — database-driven domains with weighting bar, objectives (tagged `official` or `derived` with source URL and last-verified date), topics with mastery, accuracy, question counts and resources.
- **Domain detail** — weighting, mastery, objectives → topics, performance by topic, calibration message, resources, notes, practise-this-domain.
- **Topic detail** — mastery, accuracy, confidence, study time, difficulty performance, recommendation with component breakdown, focused session starter, practise, flashcards, log study time, resources, notes, save.
- **Study Plan** — Today's Focus, session starter (Quick 15 / Standard 30 / Deep 60 / Custom, five learning modes), priority ranking of every topic, preparation phase and session mix, target exam date with days remaining / gap / suggested pace, recent sessions.
- **Study session** — generated item list (learn, practice, review incorrect, flashcards) with inline execution and completion summary.
- **Practice** — adaptive, baseline, review-mistakes and focused modes; question page with scenario, options, correct/incorrect, why, why the others are less appropriate, exam perspective, consultant perspective, sources, optional 1–5 confidence, next question; result summary.
- **Mock exams** — full simulation sized to the exam version (60 questions / 105 minutes), weighted by domain, timer, flag, previous/next, navigator, submit with confirmation; results with score, domain performance, time per question, confidence analysis, weak topics, recommended revision and full question review. Always labelled as a practice simulation.
- **Flashcards** — 61 cards with spaced repetition (Again / Hard / Good / Easy), due-first ordering, domain and topic filters, upcoming reviews.
- **Weak Areas** — every topic bucketed High / Medium / Low with Learn · Practise · Cards · Resources · Note actions.
- **Resources** — Tier 1 official pointers with source, authority, release, published and last-verified metadata; Focus on Force modules as trackable course items with progress and personal notes (no course content stored).

### Global
- Persistent shell: collapsible sidebar, top bar with global search (⌘K command palette over navigation, certifications, domains, topics and actions), notifications, profile menu; mobile drawer and bottom navigation.
- Home dashboard: greeting, certification progress, Today's Focus, recent activity, Salesforce Radar placeholder.
- Knowledge Hub foundation, Salesforce Radar foundation, Consultant Mode placeholder, Ask HQ, Notes, Saved, Settings.

## 4. Success criteria (Phase 1)

All eighteen criteria from the brief are met: open Certification HQ; see the Agentforce Service Consultant; see readiness; understand the blueprint; see domain and topic mastery; start an adaptive session; receive a personalised recommendation; practise original questions; see why answers are right or wrong; track confidence; identify weak topics; review flashcards; take a mock exam; track progress; add notes; access official resources; understand what to study next; add another certification without changing core code (see `docs/architecture.md` → Adding a certification).

## 5. Content principles

- Practice questions are **original**, written from the exam objectives and Salesforce product behaviour. No exam dumps, no Focus on Force content, no copyrighted banks. The UI states this on every explanation.
- Every explanation includes an **exam perspective** and a **consultant perspective**.
- The **official exam guide** is the source of truth for structure. The current seed carries domain names and weights from the guide as supplied; objectives are tagged `derived` and unverified because the guide could not be fetched from the build environment. See `docs/roadmap.md` → Verification tasks.
- Every knowledge item, resource and question source carries **source, authority tier, release, published and last-verified** metadata.

## 6. Non-goals for Phase 1

Multi-user collaboration, official source ingestion, AI question generation into the bank, Consultant Mode, business intelligence, native mobile apps.
