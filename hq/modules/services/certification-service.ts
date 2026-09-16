import "server-only";
import type {
  Certification,
  ExamDomain,
  ExamObjective,
  ExamVersion,
  Flashcard,
  FlashcardState,
  Note,
  PracticeAnswer,
  PracticeAttempt,
  PracticeQuestion,
  ReadinessSnapshot,
  Resource,
  ResourceProgress,
  SavedItem,
  StudyLog,
  StudySession,
  Topic,
  UserCertification,
  UserDomainMastery,
  UserSettings,
  UserTopicMastery,
} from "@/modules/core/types";
import { getStore, type DataStore } from "@/modules/data";
import { ensureUserRecords, type CurrentUser } from "@/modules/auth";
import {
  aggregateDomainMastery,
  analyzeCalibration,
  computeReadiness,
  computeTopicMastery,
  determinePhase,
  isDue,
  nextBestAction,
  recommendTopics,
  type CalibrationAnalysis,
  type NextAction,
  type PhaseResult,
  type ReadinessResult,
  type TopicRecommendation,
} from "@/modules/engine";
import { daysBetween, nowIso } from "@/lib/utils";

export interface CertificationContext {
  store: DataStore;
  user: CurrentUser;
  settings: UserSettings;
  cert: Certification;
  version: ExamVersion;
  versions: ExamVersion[];
  domains: ExamDomain[];
  objectives: ExamObjective[];
  topics: Topic[];
  questions: PracticeQuestion[];
  flashcards: Flashcard[];
  resources: Resource[];
  userCert: UserCertification;
  answers: PracticeAnswer[];
  attempts: PracticeAttempt[];
  studyLogs: StudyLog[];
  sessions: StudySession[];
  flashcardStates: FlashcardState[];
  snapshots: ReadinessSnapshot[];
  notes: Note[];
  savedItems: SavedItem[];
  resourceProgress: ResourceProgress[];
  mastery: UserTopicMastery[];
  domainMastery: UserDomainMastery[];
  readiness: ReadinessResult;
  recommendations: TopicRecommendation[];
  phase: PhaseResult;
  calibration: CalibrationAnalysis;
  nextAction: NextAction;
  daysRemaining: number | null;
  flashcardsDueIds: Set<string>;
  totalStudyMinutes: number;
  streakDays: number;
  lastActivityAt: string | null;
  now: Date;
}

export async function getCertificationBySlug(slug: string): Promise<Certification | null> {
  return getStore().get("certifications", { slug });
}

export async function listCertifications(): Promise<Certification[]> {
  return getStore().list("certifications", undefined, { orderBy: "displayOrder" });
}

export async function currentVersionFor(store: DataStore, certificationId: string): Promise<ExamVersion | null> {
  const versions = await store.list("exam_versions", { certificationId });
  return versions.find((v) => v.status === "current") ?? versions[0] ?? null;
}

async function ensureUserCertification(store: DataStore, userId: string, cert: Certification, version: ExamVersion): Promise<UserCertification> {
  const existing = await store.get("user_certifications", { userId, certificationId: cert.id });
  if (existing) return existing;
  const row: UserCertification = {
    userId,
    certificationId: cert.id,
    examVersionId: version.id,
    status: "in_progress",
    targetExamDate: null,
    startedAt: nowIso(),
    completedAt: null,
    updatedAt: nowIso(),
  };
  await store.upsert("user_certifications", row);
  return row;
}

export function computeAllMastery(params: {
  userId: string;
  topics: Topic[];
  answers: PracticeAnswer[];
  studyLogs: StudyLog[];
  now: Date;
}): UserTopicMastery[] {
  const byTopicAnswers = new Map<string, PracticeAnswer[]>();
  for (const a of params.answers) byTopicAnswers.set(a.topicId, [...(byTopicAnswers.get(a.topicId) ?? []), a]);
  const byTopicLogs = new Map<string, StudyLog[]>();
  for (const l of params.studyLogs) if (l.topicId) byTopicLogs.set(l.topicId, [...(byTopicLogs.get(l.topicId) ?? []), l]);
  return params.topics.map((t) =>
    computeTopicMastery({
      userId: params.userId,
      topicId: t.id,
      domainId: t.examDomainId,
      examVersionId: t.examVersionId,
      answers: byTopicAnswers.get(t.id) ?? [],
      studyLogs: byTopicLogs.get(t.id) ?? [],
      now: params.now,
    }),
  );
}

export function computeDomainMastery(params: {
  userId: string;
  domains: ExamDomain[];
  topics: Topic[];
  mastery: UserTopicMastery[];
  now: Date;
}): UserDomainMastery[] {
  return params.domains.map((d) => {
    const topics = params.topics.filter((t) => t.examDomainId === d.id);
    const rows = params.mastery.filter((m) => m.domainId === d.id);
    const agg = aggregateDomainMastery(rows, topics.length);
    return {
      userId: params.userId,
      examDomainId: d.id,
      examVersionId: d.examVersionId,
      ...agg,
      topicsTotal: topics.length,
      updatedAt: params.now.toISOString(),
    };
  });
}

function computeStreakDays(activityDates: string[], now: Date): number {
  const days = new Set(activityDates.map((d) => d.slice(0, 10)));
  let streak = 0;
  const cursor = new Date(now);
  // Allow today to be empty (streak counts up to yesterday).
  if (!days.has(cursor.toISOString().slice(0, 10))) cursor.setDate(cursor.getDate() - 1);
  while (days.has(cursor.toISOString().slice(0, 10))) {
    streak += 1;
    cursor.setDate(cursor.getDate() - 1);
  }
  return streak;
}

/** Loads everything a certification workspace needs and runs the engines. */
export async function loadCertificationContext(slug: string, user: CurrentUser): Promise<CertificationContext | null> {
  const store = getStore();
  const now = new Date();
  const settings = await ensureUserRecords(user);
  const cert = await store.get("certifications", { slug });
  if (!cert) return null;
  const versions = await store.list("exam_versions", { certificationId: cert.id });
  const userCertExisting = await store.get("user_certifications", { userId: user.id, certificationId: cert.id });
  const currentVersion = versions.find((v) => v.status === "current") ?? versions[0];
  if (!currentVersion) return null;
  // The learner stays attached to the version they started; the UI warns if it is no longer current.
  const version = versions.find((v) => v.id === userCertExisting?.examVersionId) ?? currentVersion;
  const userCert = userCertExisting ?? (await ensureUserCertification(store, user.id, cert, version));

  const [domains, objectives, topics, questions, flashcards, resources] = await Promise.all([
    store.list("exam_domains", { examVersionId: version.id }, { orderBy: "displayOrder" }),
    store.list("exam_objectives", { examVersionId: version.id }, { orderBy: "displayOrder" }),
    store.list("topics", { examVersionId: version.id }, { orderBy: "displayOrder" }),
    store.list("practice_questions", { examVersionId: version.id }),
    store.list("flashcards", { examVersionId: version.id }),
    store.list("resources", { certificationId: cert.id }, { orderBy: "displayOrder" }),
  ]);

  const topicIds = new Set(topics.map((t) => t.id));
  const [allAnswers, attempts, allLogs, sessions, flashcardStates, snapshots, notes, savedItems, resourceProgress] = await Promise.all([
    store.list("practice_answers", { userId: user.id }),
    store.list("practice_attempts", { userId: user.id, certificationId: cert.id }, { orderBy: "startedAt", direction: "desc" }),
    store.list("study_logs", { userId: user.id, certificationId: cert.id }),
    store.list("study_sessions", { userId: user.id, certificationId: cert.id }, { orderBy: "startedAt", direction: "desc" }),
    store.list("flashcard_states", { userId: user.id }),
    store.list("readiness_snapshots", { userId: user.id, certificationId: cert.id }, { orderBy: "at" }),
    store.list("notes", { userId: user.id }, { orderBy: "updatedAt", direction: "desc" }),
    store.list("saved_items", { userId: user.id }),
    store.list("resource_progress", { userId: user.id }),
  ]);
  const answers = allAnswers.filter((a) => topicIds.has(a.topicId));
  const studyLogs = allLogs;

  const mastery = computeAllMastery({ userId: user.id, topics, answers, studyLogs, now });
  const domainMastery = computeDomainMastery({ userId: user.id, domains, topics, mastery, now });
  const mockAttempts = attempts.filter((a) => a.mode === "mock_exam" && a.completedAt);
  const readiness = computeReadiness({ domains, topics, mastery, mockAttempts, passingScore: version.passingScore });
  const daysRemaining = userCert.targetExamDate ? daysBetween(now, new Date(userCert.targetExamDate)) : null;
  const recommendations = recommendTopics({ topics, domains, mastery, answers, targetExamDate: userCert.targetExamDate, now });
  const phase = determinePhase({
    coverage: readiness.coverage,
    averageMastery: readiness.weightedMastery,
    questionsAnswered: readiness.questionsAnswered,
    mockExamsCompleted: mockAttempts.length,
    daysRemaining,
  });
  const calibration = analyzeCalibration(answers);
  const stateByCard = new Map(flashcardStates.map((s) => [s.flashcardId, s]));
  const flashcardsDueIds = new Set(flashcards.filter((f) => isDue(stateByCard.get(f.id), now)).map((f) => f.id));
  const nextAction = nextBestAction({
    certSlug: cert.slug,
    readiness,
    phase,
    recommendations,
    calibration,
    flashcardsDue: flashcardsDueIds.size,
    daysRemaining,
    preferredSessionMinutes: settings.preferredSessionMinutes,
  });

  const activityDates = [
    ...answers.map((a) => a.answeredAt),
    ...studyLogs.map((l) => l.at),
    ...flashcardStates.map((s) => s.lastReviewedAt).filter((x): x is string => Boolean(x)),
  ];
  const lastActivityAt = activityDates.sort().at(-1) ?? null;
  const totalStudyMinutes = Math.round(studyLogs.reduce((s, l) => s + l.minutes, 0));

  return {
    store,
    user,
    settings,
    cert,
    version,
    versions,
    domains,
    objectives,
    topics,
    questions,
    flashcards,
    resources,
    userCert,
    answers,
    attempts,
    studyLogs,
    sessions,
    flashcardStates,
    snapshots,
    notes,
    savedItems,
    resourceProgress,
    mastery,
    domainMastery,
    readiness,
    recommendations,
    phase,
    calibration,
    nextAction,
    daysRemaining,
    flashcardsDueIds,
    totalStudyMinutes,
    streakDays: computeStreakDays(activityDates, now),
    lastActivityAt,
    now,
  };
}

/**
 * Persists mastery rows and a daily readiness snapshot after activity.
 * Called by write services; read paths recompute from evidence.
 */
export async function persistProgress(store: DataStore, user: CurrentUser, slug: string): Promise<void> {
  const ctx = await loadCertificationContext(slug, user);
  if (!ctx) return;
  for (const m of ctx.mastery) if (m.questionsAttempted > 0 || m.studyTimeMinutes > 0) await store.upsert("user_topic_mastery", m);
  for (const d of ctx.domainMastery) await store.upsert("user_domain_mastery", d);
  const today = ctx.now.toISOString().slice(0, 10);
  const existing = ctx.snapshots.find((s) => s.at.slice(0, 10) === today);
  const snapshot: ReadinessSnapshot = {
    id: existing?.id ?? `rs_${user.id}_${ctx.cert.id}_${today}`,
    userId: user.id,
    certificationId: ctx.cert.id,
    examVersionId: ctx.version.id,
    readinessScore: ctx.readiness.readinessScore,
    accuracy: ctx.readiness.accuracy,
    questionsAnswered: ctx.readiness.questionsAnswered,
    at: ctx.now.toISOString(),
  };
  await store.upsert("readiness_snapshots", snapshot);
  // Refresh persisted recommendations (top 10) for API consumers and history.
  const old = await store.list("study_recommendations", { userId: user.id, certificationId: ctx.cert.id });
  for (const r of old) if (!r.completedAt) await store.remove("study_recommendations", { id: r.id });
  for (const r of ctx.recommendations.slice(0, 10)) {
    await store.upsert("study_recommendations", {
      id: `rec_${user.id}_${r.topicId}`,
      userId: user.id,
      certificationId: ctx.cert.id,
      examVersionId: ctx.version.id,
      topicId: r.topicId,
      domainId: r.domainId,
      priorityScore: r.priorityScore,
      reason: r.reason,
      reasons: r.reasons,
      recommendedDuration: r.recommendedDuration,
      recommendedActivity: r.recommendedActivity,
      generatedAt: ctx.now.toISOString(),
      completedAt: null,
    });
  }
}
