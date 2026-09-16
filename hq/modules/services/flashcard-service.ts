import "server-only";
import type { FlashcardRating, FlashcardState } from "@/modules/core/types";
import type { CurrentUser } from "@/modules/auth";
import { getStore } from "@/modules/data";
import { initialFlashcardState, scheduleReview } from "@/modules/engine";
import { nowIso, uid } from "@/lib/utils";

export async function reviewFlashcard(user: CurrentUser, flashcardId: string, rating: FlashcardRating): Promise<FlashcardState> {
  const store = getStore();
  const card = await store.get("flashcards", { id: flashcardId });
  if (!card) throw new Error("Flashcard not found");
  const now = new Date();
  const current = (await store.get("flashcard_states", { userId: user.id, flashcardId })) ?? initialFlashcardState(user.id, flashcardId, card.topicId, now);
  const next = scheduleReview(current, rating, now);
  await store.upsert("flashcard_states", next);
  await store.insert("flashcard_reviews", {
    id: uid("fr"),
    userId: user.id,
    flashcardId,
    topicId: card.topicId,
    rating,
    reviewedAt: nowIso(),
    intervalDays: next.intervalDays,
    easeFactor: next.easeFactor,
    nextReviewAt: next.nextReviewAt,
  });
  // Half a minute of study per card, attributed to the topic.
  await store.insert("study_logs", {
    id: uid("log"),
    userId: user.id,
    certificationId: card.certificationId,
    topicId: card.topicId,
    domainId: card.domainId,
    kind: "flashcards",
    minutes: 0.5,
    sessionId: null,
    at: nowIso(),
  });
  return next;
}
