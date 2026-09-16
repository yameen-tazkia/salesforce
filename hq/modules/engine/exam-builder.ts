import type { AttemptSummary, ExamDomain, PracticeAnswer, PracticeQuestion } from "@/modules/core/types";
import { round, shuffle } from "@/lib/utils";

/**
 * Mock exam builder — distributes questions across domains by exam
 * weighting, preferring least-recently-seen questions, and reports when
 * the bank is smaller than the blueprint requires.
 */

export interface ExamAllocation {
  domainId: string;
  domainName: string;
  weight: number;
  requested: number;
  allocated: number;
  available: number;
}

export interface MockExamPlan {
  questionIds: string[];
  allocations: ExamAllocation[];
  requestedTotal: number;
  total: number;
  shortfall: number;
}

export function allocateByWeight(domains: ExamDomain[], total: number): Map<string, number> {
  const totalWeight = domains.reduce((s, d) => s + d.weight, 0) || 100;
  const raw = domains.map((d) => ({ id: d.id, exact: (d.weight / totalWeight) * total }));
  const alloc = new Map(raw.map((r) => [r.id, Math.floor(r.exact)]));
  let remaining = total - [...alloc.values()].reduce((a, b) => a + b, 0);
  // Largest remainder method.
  const byRemainder = [...raw].sort((a, b) => b.exact - Math.floor(b.exact) - (a.exact - Math.floor(a.exact)));
  for (const r of byRemainder) {
    if (remaining <= 0) break;
    alloc.set(r.id, (alloc.get(r.id) ?? 0) + 1);
    remaining -= 1;
  }
  return alloc;
}

export function buildMockExam(params: {
  questions: PracticeQuestion[];
  domains: ExamDomain[];
  answers: PracticeAnswer[];
  questionCount: number;
  seed?: number;
}): MockExamPlan {
  const { questions, domains, answers, questionCount } = params;
  const alloc = allocateByWeight(domains, questionCount);

  const lastSeen = new Map<string, string>();
  for (const a of answers) {
    const prev = lastSeen.get(a.questionId);
    if (!prev || prev < a.answeredAt) lastSeen.set(a.questionId, a.answeredAt);
  }
  const orderPool = (pool: PracticeQuestion[]) =>
    shuffle(pool, params.seed).sort((a, b) => (lastSeen.get(a.id) ?? "") < (lastSeen.get(b.id) ?? "") ? -1 : (lastSeen.get(a.id) ?? "") > (lastSeen.get(b.id) ?? "") ? 1 : 0);

  const chosen: string[] = [];
  const allocations: ExamAllocation[] = [];
  const leftovers: PracticeQuestion[] = [];

  for (const d of domains) {
    const pool = orderPool(questions.filter((q) => q.domainId === d.id && q.reviewStatus !== "rejected"));
    const requested = alloc.get(d.id) ?? 0;
    const take = pool.slice(0, requested);
    leftovers.push(...pool.slice(requested));
    chosen.push(...take.map((q) => q.id));
    allocations.push({ domainId: d.id, domainName: d.name, weight: d.weight, requested, allocated: take.length, available: pool.length });
  }

  // Fill shortfalls from other domains' leftovers so the exam is as long as possible.
  if (chosen.length < questionCount && leftovers.length) {
    for (const q of orderPool(leftovers)) {
      if (chosen.length >= questionCount) break;
      chosen.push(q.id);
      const a = allocations.find((x) => x.domainId === q.domainId);
      if (a) a.allocated += 1;
    }
  }

  const questionIds = shuffle(chosen, params.seed);
  return {
    questionIds,
    allocations,
    requestedTotal: questionCount,
    total: questionIds.length,
    shortfall: Math.max(0, questionCount - questionIds.length),
  };
}

export function isAnswerCorrect(question: PracticeQuestion, selected: string[]): boolean {
  const a = [...question.correctOptionIds].sort().join("|");
  const b = [...new Set(selected)].sort().join("|");
  return a === b;
}

export function summariseAttempt(params: {
  questions: PracticeQuestion[];
  answers: PracticeAnswer[];
  startedAt: string;
  completedAt: string;
}): AttemptSummary {
  const { questions, answers } = params;
  const byQuestion = new Map(answers.map((a) => [a.questionId, a]));
  const total = questions.length;
  const answered = answers.length;
  const correct = answers.filter((a) => a.isCorrect).length;
  const domainMap = new Map<string, { correct: number; total: number }>();
  for (const q of questions) {
    const d = domainMap.get(q.domainId) ?? { correct: 0, total: 0 };
    d.total += 1;
    const a = byQuestion.get(q.id);
    if (a?.isCorrect) d.correct += 1;
    domainMap.set(q.domainId, d);
  }
  const durationSeconds = Math.max(0, Math.round((new Date(params.completedAt).getTime() - new Date(params.startedAt).getTime()) / 1000));
  return {
    // Unanswered questions count as incorrect, as in the real exam.
    score: total ? round((correct / total) * 100) : 0,
    correct,
    answered,
    total,
    durationSeconds,
    domainBreakdown: [...domainMap.entries()].map(([domainId, v]) => ({ domainId, ...v })),
  };
}
