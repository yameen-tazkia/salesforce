import "server-only";
import type { LearningMode, SessionItemStatus, StudySession } from "@/modules/core/types";
import type { CurrentUser } from "@/modules/auth";
import { buildSession, sessionTypeFor } from "@/modules/engine";
import { nowIso, uid } from "@/lib/utils";
import { loadCertificationContext, persistProgress, type CertificationContext } from "./certification-service";

export async function createSession(ctx: CertificationContext, params: { minutes: number; mode: LearningMode; focusTopicId?: string | null }): Promise<StudySession> {
  const plan = buildSession({
    durationMinutes: params.minutes,
    mode: params.mode,
    phase: ctx.phase,
    recommendations: ctx.recommendations,
    topics: ctx.topics,
    questions: ctx.questions,
    flashcards: ctx.flashcards,
    flashcardDueIds: ctx.flashcardsDueIds,
    resources: ctx.resources,
    mastery: ctx.mastery,
    answers: ctx.answers,
    focusTopicId: params.focusTopicId ?? null,
    now: ctx.now,
  });
  const session: StudySession = {
    id: uid("ses"),
    userId: ctx.user.id,
    certificationId: ctx.cert.id,
    examVersionId: ctx.version.id,
    durationMinutes: params.minutes,
    sessionType: sessionTypeFor(params.minutes),
    mode: params.mode,
    topicIds: plan.topicIds,
    items: plan.items,
    startedAt: nowIso(),
    completedAt: null,
    performanceSummary: null,
  };
  await ctx.store.insert("study_sessions", session);
  return session;
}

/** Marks a session item; logs study time for learn/resource items when completed. */
export async function updateSessionItem(user: CurrentUser, slug: string, sessionId: string, itemId: string, status: SessionItemStatus, payloadPatch?: Record<string, unknown>): Promise<StudySession> {
  const ctx = await loadCertificationContext(slug, user);
  if (!ctx) throw new Error("Certification not found");
  const session = await ctx.store.get("study_sessions", { id: sessionId });
  if (!session || session.userId !== user.id) throw new Error("Session not found");
  const item = session.items.find((i) => i.id === itemId);
  if (!item) throw new Error("Item not found");
  const wasDone = item.status === "done";
  const items = session.items.map((i) => (i.id === itemId ? { ...i, status, payload: { ...i.payload, ...(payloadPatch ?? {}) } } : i));
  const updated = (await ctx.store.update("study_sessions", { id: sessionId }, { items }))!;
  if (status === "done" && !wasDone && (item.kind === "learn" || item.kind === "resource" || item.kind === "review")) {
    await ctx.store.insert("study_logs", {
      id: uid("log"),
      userId: user.id,
      certificationId: ctx.cert.id,
      topicId: item.topicId,
      domainId: item.domainId,
      kind: item.kind === "resource" ? "resource" : item.kind,
      minutes: item.durationMinutes,
      sessionId,
      at: nowIso(),
    });
    await persistProgress(ctx.store, user, slug);
  }
  return updated;
}

export async function completeSession(user: CurrentUser, slug: string, sessionId: string): Promise<StudySession> {
  const ctx = await loadCertificationContext(slug, user);
  if (!ctx) throw new Error("Certification not found");
  const session = await ctx.store.get("study_sessions", { id: sessionId });
  if (!session || session.userId !== user.id) throw new Error("Session not found");
  const attempts = ctx.attempts.filter((a) => a.sessionId === sessionId);
  const answers = ctx.answers.filter((a) => attempts.some((t) => t.id === a.attemptId));
  const reviews = await ctx.store.list("flashcard_reviews", { userId: user.id });
  const since = new Date(session.startedAt).getTime();
  const flashcardsReviewed = reviews.filter((r) => new Date(r.reviewedAt).getTime() >= since).length;
  const logs = ctx.studyLogs.filter((l) => l.sessionId === sessionId);
  const items = session.items.map((i) => (i.status === "pending" || i.status === "active" ? { ...i, status: "skipped" as SessionItemStatus } : i));
  const performanceSummary = {
    questionsAnswered: answers.length,
    questionsCorrect: answers.filter((a) => a.isCorrect).length,
    flashcardsReviewed,
    minutesLogged: Math.round(logs.reduce((s, l) => s + l.minutes, 0) + answers.length * 2 + flashcardsReviewed * 0.5),
    itemsCompleted: items.filter((i) => i.status === "done").length,
    itemsTotal: items.length,
  };
  const updated = (await ctx.store.update("study_sessions", { id: sessionId }, { items, completedAt: nowIso(), performanceSummary }))!;
  await persistProgress(ctx.store, user, slug);
  return updated;
}

/** Ad-hoc study time (e.g. reading a topic page or a resource). */
export async function logStudyTime(user: CurrentUser, slug: string, params: { topicId: string | null; domainId: string | null; minutes: number; kind: "learn" | "resource" | "review" }): Promise<void> {
  const ctx = await loadCertificationContext(slug, user);
  if (!ctx) throw new Error("Certification not found");
  await ctx.store.insert("study_logs", {
    id: uid("log"),
    userId: user.id,
    certificationId: ctx.cert.id,
    topicId: params.topicId,
    domainId: params.domainId,
    kind: params.kind,
    minutes: Math.max(1, Math.min(240, Math.round(params.minutes))),
    sessionId: null,
    at: nowIso(),
  });
  await persistProgress(ctx.store, user, slug);
}
