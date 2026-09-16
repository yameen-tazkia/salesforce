import type { FlashcardRating, FlashcardState } from "@/modules/core/types";
import { round } from "@/lib/utils";

/**
 * Spaced repetition — an SM-2 style scheduler.
 * Ratings: again (lapse), hard, good, easy. Intervals in days; "again"
 * brings the card back in ten minutes.
 */

export const SR_DEFAULTS = {
  initialEase: 2.5,
  minEase: 1.3,
  againMinutes: 10,
  firstGoodIntervalDays: 1,
  secondGoodIntervalDays: 3,
  hardMultiplier: 1.2,
  easyBonus: 1.3,
  maxIntervalDays: 120,
} as const;

export function initialFlashcardState(userId: string, flashcardId: string, topicId: string, now: Date = new Date()): FlashcardState {
  return {
    userId,
    flashcardId,
    topicId,
    intervalDays: 0,
    easeFactor: SR_DEFAULTS.initialEase,
    repetitions: 0,
    lapses: 0,
    lastRating: null,
    lastReviewedAt: null,
    nextReviewAt: now.toISOString(),
  };
}

export function scheduleReview(state: FlashcardState, rating: FlashcardRating, now: Date = new Date()): FlashcardState {
  const D = SR_DEFAULTS;
  let { intervalDays, easeFactor, repetitions, lapses } = state;
  let nextMs: number;

  switch (rating) {
    case "again":
      repetitions = 0;
      lapses += 1;
      easeFactor = Math.max(D.minEase, easeFactor - 0.2);
      intervalDays = 0;
      nextMs = now.getTime() + D.againMinutes * 60000;
      break;
    case "hard":
      easeFactor = Math.max(D.minEase, easeFactor - 0.15);
      intervalDays = Math.max(1, round(intervalDays * D.hardMultiplier, 2));
      repetitions += 1;
      nextMs = now.getTime() + intervalDays * 86400000;
      break;
    case "good":
      if (repetitions === 0) intervalDays = D.firstGoodIntervalDays;
      else if (repetitions === 1) intervalDays = D.secondGoodIntervalDays;
      else intervalDays = round(intervalDays * easeFactor, 2);
      repetitions += 1;
      nextMs = now.getTime() + intervalDays * 86400000;
      break;
    case "easy":
      easeFactor = easeFactor + 0.15;
      intervalDays = Math.max(D.secondGoodIntervalDays, round(intervalDays * easeFactor * D.easyBonus, 2));
      repetitions += 1;
      nextMs = now.getTime() + intervalDays * 86400000;
      break;
  }

  intervalDays = Math.min(D.maxIntervalDays, intervalDays);
  if (rating !== "again") nextMs = Math.min(nextMs, now.getTime() + D.maxIntervalDays * 86400000);

  return {
    ...state,
    intervalDays,
    easeFactor: round(easeFactor, 2),
    repetitions,
    lapses,
    lastRating: rating,
    lastReviewedAt: now.toISOString(),
    nextReviewAt: new Date(nextMs).toISOString(),
  };
}

export function isDue(state: FlashcardState | undefined, now: Date = new Date()): boolean {
  if (!state) return true;
  return new Date(state.nextReviewAt).getTime() <= now.getTime();
}
