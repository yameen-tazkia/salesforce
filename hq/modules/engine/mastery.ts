import type {
  DifficultyPerformance,
  FlashcardState,
  PracticeAnswer,
  StudyLog,
  UserTopicMastery,
} from "@/modules/core/types";
import { avg, clamp, daysBetween, round } from "@/lib/utils";

/**
 * MasteryEngine — computes a topic's mastery from its evidence.
 *
 * Mastery is NOT correct/total. It blends difficulty-weighted accuracy with
 * recent accuracy, scales by how much evidence exists, credits study time
 * when practice evidence is thin, penalises false confidence, and decays
 * gently with time since last practice. Every weight lives in
 * MASTERY_WEIGHTS so the formula can evolve without touching callers.
 */

export const MASTERY_WEIGHTS = {
  /** Accuracy weight per difficulty. Hard questions count more. */
  difficulty: { easy: 0.8, medium: 1.0, hard: 1.3 },
  /** Blend of overall (difficulty-weighted) and recent accuracy. */
  overallAccuracy: 0.6,
  recentAccuracy: 0.4,
  /** Number of recent answers considered "recent". */
  recentWindow: 10,
  /** Attempts needed for ~63% evidence (1 - e^-1). */
  evidenceScale: 5,
  /** Max mastery earned from study time alone, and minutes per point. */
  studyCap: 25,
  studyMinutesPerPoint: 2,
  /** False-confidence penalty multiplier. */
  falseConfidencePenalty: 0.9,
  falseConfidenceMinConfidence: 3.8,
  falseConfidenceMaxAccuracy: 60,
  /** Recency: floor and half-life in days. */
  recencyFloor: 0.75,
  recencyHalfLifeDays: 21,
} as const;

export interface MasteryInput {
  userId: string;
  topicId: string;
  domainId: string;
  examVersionId: string;
  answers: PracticeAnswer[]; // any order
  studyLogs: StudyLog[];
  flashcardStates?: FlashcardState[];
  now?: Date;
}

export function emptyDifficultyPerformance(): DifficultyPerformance {
  return {
    easy: { attempted: 0, correct: 0 },
    medium: { attempted: 0, correct: 0 },
    hard: { attempted: 0, correct: 0 },
  };
}

export function reviewIntervalDaysFor(mastery: number): number {
  if (mastery >= 85) return 14;
  if (mastery >= 70) return 7;
  if (mastery >= 50) return 4;
  if (mastery >= 30) return 2;
  return 1;
}

export function computeTopicMastery(input: MasteryInput): UserTopicMastery {
  const now = input.now ?? new Date();
  const W = MASTERY_WEIGHTS;
  const answers = [...input.answers].sort((a, b) => a.answeredAt.localeCompare(b.answeredAt));

  const attempted = answers.length;
  const correct = answers.filter((a) => a.isCorrect).length;
  const incorrect = attempted - correct;

  const difficultyPerformance = emptyDifficultyPerformance();
  for (const a of answers) {
    const d = difficultyPerformance[a.difficulty];
    d.attempted += 1;
    if (a.isCorrect) d.correct += 1;
  }

  // Difficulty-weighted accuracy (0-100).
  let wSum = 0;
  let wCorrect = 0;
  for (const a of answers) {
    const w = W.difficulty[a.difficulty];
    wSum += w;
    if (a.isCorrect) wCorrect += w;
  }
  const weightedAccuracy = wSum > 0 ? (wCorrect / wSum) * 100 : null;
  const accuracy = attempted > 0 ? (correct / attempted) * 100 : null;

  const recent = answers.slice(-W.recentWindow);
  const recentAccuracy = recent.length > 0 ? (recent.filter((a) => a.isCorrect).length / recent.length) * 100 : null;

  const confidences = answers.map((a) => a.confidence).filter((c): c is 1 | 2 | 3 | 4 | 5 => c !== null);
  const confidence = confidences.length > 0 ? round(avg(confidences), 2) : null;

  // Streak of consecutive correct answers ending at the latest answer.
  let streak = 0;
  for (let i = answers.length - 1; i >= 0; i--) {
    if (answers[i].isCorrect) streak += 1;
    else break;
  }

  const studyTimeMinutes = round(input.studyLogs.reduce((s, l) => s + l.minutes, 0), 1);
  const lastPracticedAt = attempted > 0 ? answers[attempted - 1].answeredAt : null;
  const lastStudiedIso = input.studyLogs.length > 0 ? input.studyLogs.map((l) => l.at).sort().at(-1)! : null;
  const lastStudiedAt = lastStudiedIso;

  // --- Formula --------------------------------------------------------------
  const evidence = attempted > 0 ? 1 - Math.exp(-attempted / W.evidenceScale) : 0;
  const performance =
    weightedAccuracy !== null && recentAccuracy !== null
      ? W.overallAccuracy * weightedAccuracy + W.recentAccuracy * recentAccuracy
      : 0;

  let practiceComponent = performance * evidence;
  const falseConfidence =
    confidence !== null &&
    accuracy !== null &&
    confidence >= W.falseConfidenceMinConfidence &&
    accuracy < W.falseConfidenceMaxAccuracy;
  if (falseConfidence) practiceComponent *= W.falseConfidencePenalty;

  const studyComponent = Math.min(W.studyCap, studyTimeMinutes / W.studyMinutesPerPoint) * (1 - evidence);

  let mastery = practiceComponent + studyComponent;

  const lastActivity = [lastPracticedAt, lastStudiedAt].filter(Boolean).sort().at(-1) ?? null;
  if (lastActivity) {
    const days = Math.max(0, daysBetween(new Date(lastActivity), now));
    const recency = W.recencyFloor + (1 - W.recencyFloor) * Math.exp((-days * Math.LN2) / W.recencyHalfLifeDays);
    mastery *= recency;
  }

  mastery = round(clamp(mastery, 0, 100));

  const reviewDueAt = lastActivity
    ? new Date(new Date(lastActivity).getTime() + reviewIntervalDaysFor(mastery) * 86400000).toISOString()
    : null;

  return {
    userId: input.userId,
    topicId: input.topicId,
    domainId: input.domainId,
    examVersionId: input.examVersionId,
    masteryScore: mastery,
    accuracy: accuracy !== null ? round(accuracy) : null,
    confidence,
    questionsAttempted: attempted,
    questionsCorrect: correct,
    questionsIncorrect: incorrect,
    recentAccuracy: recentAccuracy !== null ? round(recentAccuracy) : null,
    lastPracticedAt,
    lastStudiedAt,
    studyTimeMinutes,
    difficultyPerformance,
    streak,
    reviewDueAt,
    updatedAt: now.toISOString(),
  };
}

/** Aggregate topic mastery rows into a domain view. */
export function aggregateDomainMastery(
  rows: UserTopicMastery[],
  topicsTotal: number,
): {
  masteryScore: number;
  accuracy: number | null;
  confidence: number | null;
  questionsAttempted: number;
  questionsCorrect: number;
  questionsIncorrect: number;
  topicsCovered: number;
  lastPracticedAt: string | null;
} {
  const attempted = rows.reduce((s, r) => s + r.questionsAttempted, 0);
  const correct = rows.reduce((s, r) => s + r.questionsCorrect, 0);
  const covered = rows.filter((r) => r.questionsAttempted > 0 || r.studyTimeMinutes > 0).length;
  // Uncovered topics count as zero mastery so a domain cannot look strong on one topic.
  const masterySum = rows.reduce((s, r) => s + r.masteryScore, 0);
  const masteryScore = topicsTotal > 0 ? round(masterySum / topicsTotal) : 0;
  const confRows = rows.filter((r) => r.confidence !== null);
  const confidence =
    confRows.length > 0
      ? round(
          confRows.reduce((s, r) => s + (r.confidence as number) * r.questionsAttempted, 0) /
            Math.max(1, confRows.reduce((s, r) => s + r.questionsAttempted, 0)),
          2,
        )
      : null;
  const lastPracticedAt = rows.map((r) => r.lastPracticedAt).filter(Boolean).sort().at(-1) ?? null;
  return {
    masteryScore,
    accuracy: attempted > 0 ? round((correct / attempted) * 100) : null,
    confidence,
    questionsAttempted: attempted,
    questionsCorrect: correct,
    questionsIncorrect: attempted - correct,
    topicsCovered: covered,
    lastPracticedAt,
  };
}
