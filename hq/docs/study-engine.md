# Study engine

All engines live in `modules/engine`, are pure functions over plain data, and are covered by `modules/engine/__tests__` (run `npm test`). Weights and thresholds are exported constants so the formulas can evolve without touching callers or UI.

## Mastery (`mastery.ts`)

Mastery is not `correct / total`. Per topic:

```
weightedAccuracy  = Σ(w_difficulty × correct) / Σ(w_difficulty)     w: easy 0.8, medium 1.0, hard 1.3
recentAccuracy    = accuracy of the last 10 answers
performance       = 0.6 × weightedAccuracy + 0.4 × recentAccuracy
evidence          = 1 − e^(−attempts / 5)                             (5 attempts ≈ 63%, 12 ≈ 91%)
practiceComponent = performance × evidence × (0.9 if false confidence)
studyComponent    = min(25, studyMinutes / 2) × (1 − evidence)        (study counts most when practice evidence is thin)
recency           = 0.75 + 0.25 × e^(−days × ln2 / 21)                 (half-life 21 days, floor 75%)
mastery           = clamp((practiceComponent + studyComponent) × recency, 0, 100)
```

Also tracked: accuracy, recent accuracy, confidence average, attempts/correct/incorrect, difficulty performance, streak, last practised, last studied, study minutes, `reviewDueAt` (1–14 days by mastery band).

Domain mastery averages topic mastery **over all topics in the domain**, so untouched topics count as zero and one strong topic cannot mask a weak domain.

## Readiness (`readiness.ts`)

```
weightedMastery = Σ(domainMastery × domainWeight) / 100
readiness = 0.5 × weightedMastery + 0.15 × coverage×100 + 0.15 × accuracy + 0.2 × mockScore
readiness = min(readiness, 35 + 65 × coverage)          ← cannot be exam-ready with untouched blueprint
```
Missing components fall back to weighted mastery (mock at 90%). Output: score, label (Getting started / Developing / Progressing / Nearly ready / Exam ready), strongest and weakest domain, risk areas (mastery < 50, ranked by weight × gap), gap to pass mark.

## Study recommendation (`recommendation.ts`)

For every topic a priority score 0–100:

| Component | Weight | Meaning |
|---|---|---|
| gap | 0.30 | 100 − mastery |
| examWeight | 0.20 | domain weight relative to the heaviest domain |
| recentErrors | 0.15 | share of the last 8 answers that were wrong |
| staleness | 0.12 | days since last activity, capped at 21 (unstudied = 100) |
| coverage | 0.10 | 100 if never studied |
| calibration | 0.05 | 100 when confidence ≥ 3.8 and accuracy < 60 |
| improvement | −0.08 | recent accuracy minus previous window (improving topics drop) |

Modifiers: +6 for thin evidence (1–3 attempts); ×0.5 for mastered (≥85) fresh topics; ×1.25 on gap and weight when the exam is within 21 days. Each result carries `reasons[]`, `reason`, `recommendedActivity` (learn / learn_then_practice / practice / review_incorrect / flashcards) and `recommendedDuration` (10–30 min). Buckets: High ≥ 60, Medium 40–59, Low < 40.

## Preparation phase (`phase.ts`)

Not calendar weeks. Discovery (coverage < 30% or < 15 answers) → Foundation (weighted mastery < 45) → Strengthening (< 65 or coverage < 85%) → Exam readiness. Final preparation overrides when a target date is ≤ 14 days away and coverage ≥ 60%. Each phase defines a session mix (learn/practice/review/flashcards) and whether a mock exam is recommended.

## Session builder (`session-builder.ts`)

Input: minutes, mode (learn / practice / review / flashcards / mixed → phase mix), recommendations, content, evidence, optional forced focus topic. It picks 1–3 focus topics (top of the ranking), then fills the budget: learn items (5–10 min, resources + topic overview) for topics needing them → adaptive practice (2 min/question) → review of latest incorrect answers (1.5 min each) → flashcards (0.5 min each, due first). Output items carry payloads (question ids, flashcard ids, resource ids) so the session runner executes them inline.

## Adaptive question selection (`adaptive-selector.ts`)

Score = 0.55 × topic priority + 0.20 × difficulty fit + 0.25 × exposure + jitter. Difficulty fit targets easy/medium below 35% mastery, medium in the middle, hard above 65%. Exposure: unseen 100; previously incorrect 85; seen ≥ 3 days ago 20–70; seen in the last 3 days 0 (15 if incorrect). Topic diversity is enforced (max 50% of a batch from one topic).

## Mock exam builder (`exam-builder.ts`)

Largest-remainder allocation of the exam's question count across domains by weight (60 → SD 9, IC 8, CM 8, CA 8, IK 7, IS 7, KM 7, INT 6), least-recently-seen first, shortfall filled from other domains and reported. Scoring counts unanswered as incorrect, summarises per domain, duration and confidence.

## Spaced repetition (`spaced-repetition.ts`)

SM-2 variant. Again → 10 minutes, lapse, ease −0.2; Hard → interval × 1.2, ease −0.15; Good → 1 day, 3 days, then × ease; Easy → × ease × 1.3, ease +0.15. Ease floor 1.3, interval cap 120 days.

## Confidence calibration (`confidence.ts`)

Compares average confidence (1–5 → expected accuracy 20–100%) with actual accuracy over rated answers. Flags **false confidence** (avg ≥ 3.8, accuracy < 65%), **under-confidence** (avg ≤ 2.4, accuracy ≥ 80%), otherwise well calibrated; needs at least 5 rated answers. Messages are surfaced on the overview, domain pages, mock results and drive the next best action.

## Next best action (`next-action.ts`)

Ordered rules: fewer than 8 answers → baseline assessment; exam ≤ 7 days and no mock → mock exam; false confidence → learn the top topic; otherwise the top recommendation's activity decides (learn / review mistakes / flashcards / practise / start a session). Produces headline, detail, CTA and href; never hardcoded in the UI.
