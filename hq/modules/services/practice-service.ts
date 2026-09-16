import "server-only";
import type { AttemptMode, Confidence, PracticeAnswer, PracticeAttempt } from "@/modules/core/types";
import type { CurrentUser } from "@/modules/auth";
import { buildMockExam, isAnswerCorrect, selectQuestions, summariseAttempt } from "@/modules/engine";
import { nowIso, uid } from "@/lib/utils";
import { loadCertificationContext, persistProgress, type CertificationContext } from "./certification-service";

export interface StartPracticeOptions {
  mode?: "adaptive" | "baseline" | "review" | "topic" | "domain";
  topicId?: string | null;
  domainId?: string | null;
  count?: number;
  sessionId?: string | null;
}

/** Starts an adaptive practice attempt (a batch of questions chosen by the selector). */
export async function startPractice(ctx: CertificationContext, options: StartPracticeOptions = {}): Promise<PracticeAttempt> {
  const count = options.count ?? 10;
  let questionIds: string[] = [];

  if (options.mode === "review") {
    const latest = new Map<string, PracticeAnswer>();
    for (const a of ctx.answers) {
      const p = latest.get(a.questionId);
      if (!p || p.answeredAt < a.answeredAt) latest.set(a.questionId, a);
    }
    questionIds = [...latest.values()]
      .filter((a) => !a.isCorrect && (!options.topicId || a.topicId === options.topicId))
      .sort((a, b) => b.answeredAt.localeCompare(a.answeredAt))
      .slice(0, count)
      .map((a) => a.questionId);
  } else if (options.mode === "baseline") {
    // One or two per domain, spread by weight, unseen first.
    const plan = buildMockExam({ questions: ctx.questions, domains: ctx.domains, answers: ctx.answers, questionCount: count });
    questionIds = plan.questionIds;
  } else {
    const picked = selectQuestions({
      questions: ctx.questions,
      recommendations: ctx.recommendations,
      mastery: ctx.mastery,
      answers: ctx.answers,
      count,
      topicIds: options.topicId ? [options.topicId] : undefined,
      domainIds: options.domainId ? [options.domainId] : undefined,
      now: ctx.now,
    });
    questionIds = picked.map((p) => p.question.id);
  }

  if (questionIds.length === 0) {
    // Nothing matched (e.g. no incorrect answers to review) — fall back to adaptive.
    questionIds = selectQuestions({
      questions: ctx.questions,
      recommendations: ctx.recommendations,
      mastery: ctx.mastery,
      answers: ctx.answers,
      count,
      now: ctx.now,
    }).map((p) => p.question.id);
  }

  const attempt: PracticeAttempt = {
    id: uid("att"),
    userId: ctx.user.id,
    certificationId: ctx.cert.id,
    examVersionId: ctx.version.id,
    mode: options.sessionId ? "session" : "practice",
    questionIds,
    currentIndex: 0,
    flaggedQuestionIds: [],
    timeLimitMinutes: null,
    sessionId: options.sessionId ?? null,
    startedAt: nowIso(),
    completedAt: null,
    summary: null,
  };
  await ctx.store.insert("practice_attempts", attempt);
  return attempt;
}

export async function startMockExam(ctx: CertificationContext): Promise<PracticeAttempt> {
  const plan = buildMockExam({
    questions: ctx.questions,
    domains: ctx.domains,
    answers: ctx.answers,
    questionCount: ctx.version.questionCount,
  });
  const attempt: PracticeAttempt = {
    id: uid("mock"),
    userId: ctx.user.id,
    certificationId: ctx.cert.id,
    examVersionId: ctx.version.id,
    mode: "mock_exam" as AttemptMode,
    questionIds: plan.questionIds,
    currentIndex: 0,
    flaggedQuestionIds: [],
    timeLimitMinutes: ctx.version.timeLimitMinutes,
    sessionId: null,
    startedAt: nowIso(),
    completedAt: null,
    summary: null,
  };
  await ctx.store.insert("practice_attempts", attempt);
  return attempt;
}

export async function recordAnswer(params: {
  user: CurrentUser;
  slug: string;
  attemptId: string;
  questionId: string;
  selectedOptionIds: string[];
  timeSpentSeconds: number;
  confidence?: Confidence | null;
}): Promise<{ answer: PracticeAnswer; isCorrect: boolean }> {
  const ctx = await loadCertificationContext(params.slug, params.user);
  if (!ctx) throw new Error("Certification not found");
  const attempt = await ctx.store.get("practice_attempts", { id: params.attemptId });
  if (!attempt || attempt.userId !== params.user.id) throw new Error("Attempt not found");
  const question = ctx.questions.find((q) => q.id === params.questionId);
  if (!question) throw new Error("Question not found");

  const isCorrect = isAnswerCorrect(question, params.selectedOptionIds);
  // In a mock exam the learner may change an answer before submitting: replace it.
  const existing = attempt.mode === "mock_exam" ? ctx.answers.find((a) => a.attemptId === attempt.id && a.questionId === question.id) : undefined;
  const answer: PracticeAnswer = {
    id: existing?.id ?? uid("ans"),
    attemptId: attempt.id,
    userId: params.user.id,
    questionId: question.id,
    topicId: question.topicId,
    domainId: question.domainId,
    difficulty: question.difficulty,
    selectedOptionIds: params.selectedOptionIds,
    isCorrect,
    confidence: params.confidence ?? existing?.confidence ?? null,
    timeSpentSeconds: Math.max(0, Math.round(params.timeSpentSeconds)),
    answeredAt: nowIso(),
  };
  await ctx.store.upsert("practice_answers", answer);

  const idx = attempt.questionIds.indexOf(question.id);
  if (idx >= 0 && attempt.mode !== "mock_exam") {
    await ctx.store.update("practice_attempts", { id: attempt.id }, { currentIndex: Math.min(attempt.questionIds.length, idx + 1) });
  }
  if (attempt.mode !== "mock_exam") await persistProgress(ctx.store, params.user, params.slug);
  return { answer, isCorrect };
}

export async function setConfidence(user: CurrentUser, slug: string, answerId: string, confidence: Confidence): Promise<void> {
  const ctx = await loadCertificationContext(slug, user);
  if (!ctx) throw new Error("Certification not found");
  const answer = await ctx.store.get("practice_answers", { id: answerId });
  if (!answer || answer.userId !== user.id) throw new Error("Answer not found");
  await ctx.store.update("practice_answers", { id: answerId }, { confidence });
  await persistProgress(ctx.store, user, slug);
}

export async function toggleFlag(user: CurrentUser, attemptId: string, questionId: string): Promise<string[]> {
  const store = (await import("@/modules/data")).getStore();
  const attempt = await store.get("practice_attempts", { id: attemptId });
  if (!attempt || attempt.userId !== user.id) throw new Error("Attempt not found");
  const flags = attempt.flaggedQuestionIds.includes(questionId)
    ? attempt.flaggedQuestionIds.filter((q) => q !== questionId)
    : [...attempt.flaggedQuestionIds, questionId];
  await store.update("practice_attempts", { id: attemptId }, { flaggedQuestionIds: flags });
  return flags;
}

export async function setAttemptIndex(user: CurrentUser, attemptId: string, index: number): Promise<void> {
  const store = (await import("@/modules/data")).getStore();
  const attempt = await store.get("practice_attempts", { id: attemptId });
  if (!attempt || attempt.userId !== user.id) throw new Error("Attempt not found");
  await store.update("practice_attempts", { id: attemptId }, { currentIndex: Math.max(0, Math.min(attempt.questionIds.length - 1, index)) });
}

export async function completeAttempt(user: CurrentUser, slug: string, attemptId: string): Promise<PracticeAttempt> {
  const ctx = await loadCertificationContext(slug, user);
  if (!ctx) throw new Error("Certification not found");
  const attempt = await ctx.store.get("practice_attempts", { id: attemptId });
  if (!attempt || attempt.userId !== user.id) throw new Error("Attempt not found");
  if (attempt.completedAt && attempt.summary) return attempt;
  const questions = attempt.questionIds.map((id) => ctx.questions.find((q) => q.id === id)).filter((q): q is NonNullable<typeof q> => Boolean(q));
  const answers = ctx.answers.filter((a) => a.attemptId === attempt.id);
  const completedAt = nowIso();
  const summary = summariseAttempt({ questions, answers, startedAt: attempt.startedAt, completedAt });
  const updated = (await ctx.store.update("practice_attempts", { id: attempt.id }, { completedAt, summary }))!;
  if (attempt.mode === "mock_exam") {
    await ctx.store.insert("study_logs", {
      id: uid("log"),
      userId: user.id,
      certificationId: ctx.cert.id,
      topicId: null,
      domainId: null,
      kind: "mock_exam",
      minutes: Math.round(summary.durationSeconds / 60),
      sessionId: null,
      at: completedAt,
    });
  }
  await persistProgress(ctx.store, user, slug);
  return updated;
}
