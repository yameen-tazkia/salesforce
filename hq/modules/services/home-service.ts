import "server-only";
import type { Certification, UserCertification } from "@/modules/core/types";
import type { CurrentUser } from "@/modules/auth";
import { getStore } from "@/modules/data";
import { ensureUserRecords } from "@/modules/auth";
import { loadCertificationContext, type CertificationContext } from "./certification-service";

export interface ActivityEntry {
  id: string;
  at: string;
  text: string;
  kind: "practice" | "flashcards" | "study" | "session" | "mock_exam";
  href?: string;
}

export interface HomeData {
  user: CurrentUser;
  displayName: string;
  certifications: { cert: Certification; userCert: UserCertification | null; context: CertificationContext | null }[];
  primary: CertificationContext | null;
  activity: ActivityEntry[];
}

export function buildActivity(ctx: CertificationContext, limit = 8): ActivityEntry[] {
  const base = `/certifications/${ctx.cert.slug}`;
  const domainName = (id: string) => ctx.domains.find((d) => d.id === id)?.name ?? "Unknown domain";
  const topicName = (id: string | null) => ctx.topics.find((t) => t.id === id)?.name ?? "a topic";
  const entries: ActivityEntry[] = [];

  // Group answers per attempt.
  const byAttempt = new Map<string, typeof ctx.answers>();
  for (const a of ctx.answers) byAttempt.set(a.attemptId, [...(byAttempt.get(a.attemptId) ?? []), a]);
  for (const [attemptId, answers] of byAttempt) {
    const attempt = ctx.attempts.find((x) => x.id === attemptId);
    const last = answers.map((a) => a.answeredAt).sort().at(-1)!;
    const correct = answers.filter((a) => a.isCorrect).length;
    const domains = [...new Set(answers.map((a) => a.domainId))];
    const where = domains.length === 1 ? domainName(domains[0]) : "mixed domains";
    if (attempt?.mode === "mock_exam") {
      entries.push({
        id: attemptId,
        at: attempt.completedAt ?? last,
        kind: "mock_exam",
        text: attempt.completedAt && attempt.summary ? `Completed a mock exam — ${attempt.summary.score}% (${attempt.summary.correct}/${attempt.summary.total})` : `Started a mock exam (${answers.length} answered)`,
        href: `${base}/mock-exams/${attemptId}${attempt.completedAt ? "/results" : ""}`,
      });
    } else {
      entries.push({
        id: attemptId,
        at: last,
        kind: "practice",
        text: `Answered ${answers.length} ${where} question${answers.length === 1 ? "" : "s"} · ${correct} correct`,
        href: `${base}/practice/${attemptId}`,
      });
    }
  }

  const reviewsByDay = new Map<string, { count: number; at: string }>();
  for (const s of ctx.flashcardStates) {
    if (!s.lastReviewedAt) continue;
    const day = s.lastReviewedAt.slice(0, 10);
    const r = reviewsByDay.get(day) ?? { count: 0, at: s.lastReviewedAt };
    r.count += 1;
    if (s.lastReviewedAt > r.at) r.at = s.lastReviewedAt;
    reviewsByDay.set(day, r);
  }
  for (const [day, r] of reviewsByDay) entries.push({ id: `fc-${day}`, at: r.at, kind: "flashcards", text: `Reviewed ${r.count} flashcard${r.count === 1 ? "" : "s"}`, href: `${base}/flashcards` });

  for (const l of ctx.studyLogs) {
    if (l.kind === "flashcards" || l.kind === "mock_exam") continue;
    entries.push({ id: l.id, at: l.at, kind: "study", text: `Studied ${topicName(l.topicId)} for ${Math.round(l.minutes)} min`, href: l.topicId ? `${base}/topics/${l.topicId}` : undefined });
  }

  for (const s of ctx.sessions) {
    if (!s.completedAt || !s.performanceSummary) continue;
    entries.push({
      id: s.id,
      at: s.completedAt,
      kind: "session",
      text: `Completed a ${s.durationMinutes}-minute session · ${s.performanceSummary.itemsCompleted}/${s.performanceSummary.itemsTotal} items`,
      href: `${base}/study/${s.id}`,
    });
  }

  return entries.sort((a, b) => b.at.localeCompare(a.at)).slice(0, limit);
}

export async function loadHome(user: CurrentUser): Promise<HomeData> {
  const store = getStore();
  const settings = await ensureUserRecords(user);
  const certs = await store.list("certifications", undefined, { orderBy: "displayOrder" });
  const userCerts = await store.list("user_certifications", { userId: user.id });
  const rows: HomeData["certifications"] = [];
  for (const cert of certs) {
    const userCert = userCerts.find((u) => u.certificationId === cert.id) ?? null;
    const context = cert.status === "active" ? await loadCertificationContext(cert.slug, user) : null;
    rows.push({ cert, userCert, context });
  }
  const primary = rows.find((r) => r.context && r.userCert?.status === "in_progress")?.context ?? rows.find((r) => r.context)?.context ?? null;
  return {
    user,
    displayName: settings.displayName,
    certifications: rows,
    primary,
    activity: primary ? buildActivity(primary) : [],
  };
}
