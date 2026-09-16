"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import type { Confidence, FlashcardRating, LearningMode, NoteKind, NoteLinks, ResourceProgressStatus, SavedItemType, SessionItemStatus, Theme } from "@/modules/core/types";
import { requireUser } from "@/modules/auth";
import {
  completeAttempt,
  completeSession,
  createSession,
  deleteNote,
  loadCertificationContext,
  logStudyTime,
  recordAnswer,
  reviewFlashcard,
  saveNote,
  setAttemptIndex,
  setCertificationStatus,
  setConfidence,
  setResourceProgress,
  setTargetExamDate,
  startMockExam,
  startPractice,
  toggleFlag,
  toggleSaved,
  updateSessionItem,
  updateSettings,
} from "@/modules/services";

/**
 * Server actions — thin wrappers over services. Each revalidates the paths
 * whose data changed. Pages stay server-rendered; client components call
 * these for mutations.
 */

function certPath(slug: string) {
  return `/certifications/${slug}`;
}

function revalidateCert(slug: string) {
  revalidatePath("/");
  revalidatePath("/certifications");
  revalidatePath(certPath(slug), "layout");
}

export async function startPracticeAction(slug: string, options: { mode?: "adaptive" | "baseline" | "review" | "topic" | "domain"; topicId?: string | null; domainId?: string | null; count?: number; sessionId?: string | null }) {
  const user = await requireUser();
  const ctx = await loadCertificationContext(slug, user);
  if (!ctx) throw new Error("Certification not found");
  const attempt = await startPractice(ctx, options);
  redirect(`${certPath(slug)}/practice/${attempt.id}`);
}

export async function startPracticeForSessionAction(slug: string, sessionId: string, itemId: string, questionIds: string[]) {
  const user = await requireUser();
  const ctx = await loadCertificationContext(slug, user);
  if (!ctx) throw new Error("Certification not found");
  const existing = ctx.attempts.find((a) => a.sessionId === sessionId && a.questionIds.join() === questionIds.join());
  if (existing) redirect(`${certPath(slug)}/practice/${existing.id}?session=${sessionId}&item=${itemId}`);
  const attempt = await startPractice(ctx, { sessionId, count: questionIds.length });
  await ctx.store.update("practice_attempts", { id: attempt.id }, { questionIds });
  await updateSessionItem(user, slug, sessionId, itemId, "active", { attemptId: attempt.id });
  redirect(`${certPath(slug)}/practice/${attempt.id}?session=${sessionId}&item=${itemId}`);
}

export async function answerAction(slug: string, attemptId: string, questionId: string, selectedOptionIds: string[], timeSpentSeconds: number) {
  const user = await requireUser();
  const result = await recordAnswer({ user, slug, attemptId, questionId, selectedOptionIds, timeSpentSeconds });
  revalidateCert(slug);
  return { answerId: result.answer.id, isCorrect: result.isCorrect };
}

export async function confidenceAction(slug: string, answerId: string, confidence: Confidence) {
  const user = await requireUser();
  await setConfidence(user, slug, answerId, confidence);
  revalidateCert(slug);
}

export async function completeAttemptAction(slug: string, attemptId: string, sessionId?: string | null, itemId?: string | null) {
  const user = await requireUser();
  const attempt = await completeAttempt(user, slug, attemptId);
  if (sessionId && itemId) await updateSessionItem(user, slug, sessionId, itemId, "done");
  revalidateCert(slug);
  if (attempt.mode === "mock_exam") redirect(`${certPath(slug)}/mock-exams/${attemptId}/results`);
  if (sessionId) redirect(`${certPath(slug)}/study/${sessionId}`);
  redirect(`${certPath(slug)}/practice/${attemptId}?done=1`);
}

export async function startMockExamAction(slug: string) {
  const user = await requireUser();
  const ctx = await loadCertificationContext(slug, user);
  if (!ctx) throw new Error("Certification not found");
  const attempt = await startMockExam(ctx);
  revalidateCert(slug);
  redirect(`${certPath(slug)}/mock-exams/${attempt.id}`);
}

export async function mockAnswerAction(slug: string, attemptId: string, questionId: string, selectedOptionIds: string[], timeSpentSeconds: number, confidence: Confidence | null) {
  const user = await requireUser();
  await recordAnswer({ user, slug, attemptId, questionId, selectedOptionIds, timeSpentSeconds, confidence });
}

export async function toggleFlagAction(attemptId: string, questionId: string) {
  const user = await requireUser();
  return toggleFlag(user, attemptId, questionId);
}

export async function setAttemptIndexAction(attemptId: string, index: number) {
  const user = await requireUser();
  await setAttemptIndex(user, attemptId, index);
}

export async function createSessionAction(slug: string, minutes: number, mode: LearningMode, focusTopicId?: string | null) {
  const user = await requireUser();
  const ctx = await loadCertificationContext(slug, user);
  if (!ctx) throw new Error("Certification not found");
  const session = await createSession(ctx, { minutes, mode, focusTopicId });
  revalidateCert(slug);
  redirect(`${certPath(slug)}/study/${session.id}`);
}

export async function sessionItemAction(slug: string, sessionId: string, itemId: string, status: SessionItemStatus) {
  const user = await requireUser();
  await updateSessionItem(user, slug, sessionId, itemId, status);
  revalidateCert(slug);
}

export async function completeSessionAction(slug: string, sessionId: string) {
  const user = await requireUser();
  await completeSession(user, slug, sessionId);
  revalidateCert(slug);
  redirect(`${certPath(slug)}/study/${sessionId}?done=1`);
}

export async function logStudyAction(slug: string, topicId: string | null, domainId: string | null, minutes: number, kind: "learn" | "resource" | "review" = "learn") {
  const user = await requireUser();
  await logStudyTime(user, slug, { topicId, domainId, minutes, kind });
  revalidateCert(slug);
}

export async function reviewFlashcardAction(slug: string, flashcardId: string, rating: FlashcardRating) {
  const user = await requireUser();
  const state = await reviewFlashcard(user, flashcardId, rating);
  revalidateCert(slug);
  return { nextReviewAt: state.nextReviewAt, intervalDays: state.intervalDays };
}

export async function saveNoteAction(input: { id?: string; title: string; body: string; kind: NoteKind; links?: NoteLinks; returnTo?: string }) {
  const user = await requireUser();
  const note = await saveNote(user, input);
  revalidatePath("/notes");
  revalidatePath("/", "layout");
  return { id: note.id };
}

export async function deleteNoteAction(id: string) {
  const user = await requireUser();
  await deleteNote(user, id);
  revalidatePath("/notes");
  revalidatePath("/", "layout");
}

export async function toggleSavedAction(itemType: SavedItemType, itemId: string) {
  const user = await requireUser();
  const saved = await toggleSaved(user, itemType, itemId);
  revalidatePath("/saved");
  revalidatePath("/", "layout");
  return { saved };
}

export async function updateSettingsAction(patch: { displayName?: string; dailyStudyMinutes?: number; preferredSessionMinutes?: number; theme?: Theme }) {
  const user = await requireUser();
  await updateSettings(user, patch);
  revalidatePath("/", "layout");
}

export async function setTargetExamDateAction(slug: string, certificationId: string, date: string | null) {
  const user = await requireUser();
  await setTargetExamDate(user, certificationId, date);
  revalidateCert(slug);
}

export async function setCertificationStatusAction(slug: string, certificationId: string, status: "not_started" | "in_progress" | "passed" | "paused") {
  const user = await requireUser();
  await setCertificationStatus(user, certificationId, status);
  revalidateCert(slug);
}

export async function resourceProgressAction(slug: string, resourceId: string, status: ResourceProgressStatus, notes?: string) {
  const user = await requireUser();
  await setResourceProgress(user, resourceId, status, notes);
  revalidateCert(slug);
}
