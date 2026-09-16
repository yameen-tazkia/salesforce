import type { Difficulty, PracticeAnswer, PracticeQuestion, UserTopicMastery } from "@/modules/core/types";
import { daysBetween } from "@/lib/utils";
import type { TopicRecommendation } from "./recommendation";

/**
 * Adaptive question selection: weakness × exam weighting × recency ×
 * confidence × difficulty × exposure, instead of random choice.
 */

export const SELECTOR_WEIGHTS = {
  topicPriority: 0.55, // from the recommendation engine (0-100)
  difficultyFit: 0.2,
  exposure: 0.25,
  /** Days before a previously answered question is eligible again. */
  recentExposureDays: 3,
  /** Max share of a batch from a single topic (rounded up). */
  maxPerTopicShare: 0.5,
  randomJitter: 4,
} as const;

export interface SelectionInput {
  questions: PracticeQuestion[];
  recommendations: TopicRecommendation[];
  mastery: UserTopicMastery[];
  answers: PracticeAnswer[];
  count: number;
  /** Restrict to these topics (e.g. a study session focus). */
  topicIds?: string[];
  /** Restrict to these domains. */
  domainIds?: string[];
  excludeQuestionIds?: string[];
  now?: Date;
  /** Deterministic jitter for tests. */
  seed?: number;
}

export function targetDifficultyFor(mastery: number): Difficulty[] {
  if (mastery < 35) return ["easy", "medium"];
  if (mastery < 65) return ["medium", "easy", "hard"];
  return ["hard", "medium"];
}

function difficultyFit(question: PracticeQuestion, mastery: number): number {
  const order = targetDifficultyFor(mastery);
  const idx = order.indexOf(question.difficulty);
  if (idx === 0) return 100;
  if (idx === 1) return 60;
  if (idx === 2) return 30;
  return 10;
}

function seededRandom(seed: number) {
  let s = seed || 1;
  return () => {
    s ^= s << 13;
    s ^= s >>> 17;
    s ^= s << 5;
    return ((s >>> 0) % 10000) / 10000;
  };
}

export interface ScoredQuestion {
  question: PracticeQuestion;
  score: number;
  reason: string;
}

export function selectQuestions(input: SelectionInput): ScoredQuestion[] {
  const W = SELECTOR_WEIGHTS;
  const now = input.now ?? new Date();
  const rand = seededRandom(input.seed ?? Math.floor(Math.random() * 1e9));
  const priorityByTopic = new Map(input.recommendations.map((r) => [r.topicId, r.priorityScore]));
  const masteryByTopic = new Map(input.mastery.map((m) => [m.topicId, m.masteryScore]));
  const exclude = new Set(input.excludeQuestionIds ?? []);

  // Latest answer per question.
  const lastAnswer = new Map<string, PracticeAnswer>();
  for (const a of input.answers) {
    const prev = lastAnswer.get(a.questionId);
    if (!prev || prev.answeredAt < a.answeredAt) lastAnswer.set(a.questionId, a);
  }

  const scored: ScoredQuestion[] = [];
  for (const q of input.questions) {
    if (exclude.has(q.id)) continue;
    if (input.topicIds && !input.topicIds.includes(q.topicId)) continue;
    if (input.domainIds && !input.domainIds.includes(q.domainId)) continue;
    if (q.reviewStatus === "rejected") continue;

    const priority = priorityByTopic.get(q.topicId) ?? 50;
    const mastery = masteryByTopic.get(q.topicId) ?? 0;
    const fit = difficultyFit(q, mastery);

    const last = lastAnswer.get(q.id);
    let exposure = 100;
    let exposureReason = "new";
    if (last) {
      const days = daysBetween(new Date(last.answeredAt), now);
      if (days < W.recentExposureDays) {
        exposure = last.isCorrect ? 0 : 15;
        exposureReason = "seen recently";
      } else if (!last.isCorrect) {
        exposure = 85;
        exposureReason = "previously incorrect";
      } else {
        exposure = Math.min(70, 20 + days * 3);
        exposureReason = "seen before";
      }
    }

    const score =
      W.topicPriority * priority + W.difficultyFit * fit + W.exposure * exposure + (rand() - 0.5) * 2 * W.randomJitter;
    scored.push({ question: q, score, reason: `${exposureReason}; topic priority ${Math.round(priority)}` });
  }

  scored.sort((a, b) => b.score - a.score);

  // Enforce topic diversity.
  const maxPerTopic = Math.max(1, Math.ceil(input.count * W.maxPerTopicShare));
  const perTopic = new Map<string, number>();
  const chosen: ScoredQuestion[] = [];
  for (const s of scored) {
    if (chosen.length >= input.count) break;
    const n = perTopic.get(s.question.topicId) ?? 0;
    if (n >= maxPerTopic) continue;
    perTopic.set(s.question.topicId, n + 1);
    chosen.push(s);
  }
  // Fill from the remainder if diversity left gaps.
  if (chosen.length < input.count) {
    const chosenIds = new Set(chosen.map((c) => c.question.id));
    for (const s of scored) {
      if (chosen.length >= input.count) break;
      if (!chosenIds.has(s.question.id)) chosen.push(s);
    }
  }
  return chosen;
}
