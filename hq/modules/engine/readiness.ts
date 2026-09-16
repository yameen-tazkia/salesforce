import type { ExamDomain, PracticeAttempt, Topic, UserTopicMastery } from "@/modules/core/types";
import { clamp, round } from "@/lib/utils";

/**
 * ReadinessEngine — "How ready am I for this exam?"
 *
 * Readiness is not average mastery. It weights domains by exam weighting,
 * requires coverage, blends in accuracy and mock exam performance, and
 * caps readiness when large parts of the blueprint are untouched.
 */

export const READINESS_WEIGHTS = {
  weightedMastery: 0.5,
  coverage: 0.15,
  accuracy: 0.15,
  mockExam: 0.2,
  /** Readiness cannot exceed floor + range × coverage. */
  coverageCapFloor: 35,
  coverageCapRange: 65,
  recentMocks: 3,
} as const;

export type ReadinessLabel = "Getting started" | "Developing" | "Progressing" | "Nearly ready" | "Exam ready";

export interface DomainReadiness {
  domainId: string;
  name: string;
  weight: number;
  mastery: number;
  accuracy: number | null;
  coverage: number; // 0-1
  questionsAttempted: number;
  /** Contribution to weighted mastery (mastery × weight / 100). */
  contribution: number;
}

export interface ReadinessResult {
  readinessScore: number;
  readinessLabel: ReadinessLabel;
  weightedMastery: number;
  coverage: number; // 0-1
  accuracy: number | null;
  mockExamScore: number | null;
  questionsAnswered: number;
  strongestDomain: DomainReadiness | null;
  weakestDomain: DomainReadiness | null;
  riskAreas: { topicId: string; topicName: string; domainName: string; mastery: number; weight: number }[];
  domains: DomainReadiness[];
  passingScore: number;
  gapToPass: number; // readiness points below passing score (0 if at/above)
}

export interface ReadinessInput {
  domains: ExamDomain[];
  topics: Topic[];
  mastery: UserTopicMastery[];
  mockAttempts: PracticeAttempt[]; // completed mock exams
  passingScore: number;
}

export function readinessLabelFor(score: number): ReadinessLabel {
  if (score < 25) return "Getting started";
  if (score < 45) return "Developing";
  if (score < 65) return "Progressing";
  if (score < 80) return "Nearly ready";
  return "Exam ready";
}

export function computeReadiness(input: ReadinessInput): ReadinessResult {
  const W = READINESS_WEIGHTS;
  const masteryByTopic = new Map(input.mastery.map((m) => [m.topicId, m]));
  const totalWeight = input.domains.reduce((s, d) => s + d.weight, 0) || 100;

  const domains: DomainReadiness[] = input.domains.map((d) => {
    const topics = input.topics.filter((t) => t.examDomainId === d.id);
    const rows = topics.map((t) => masteryByTopic.get(t.id));
    const masterySum = rows.reduce((s, r) => s + (r?.masteryScore ?? 0), 0);
    const mastery = topics.length ? round(masterySum / topics.length) : 0;
    const attempted = rows.reduce((s, r) => s + (r?.questionsAttempted ?? 0), 0);
    const correct = rows.reduce((s, r) => s + (r?.questionsCorrect ?? 0), 0);
    const covered = rows.filter((r) => r && (r.questionsAttempted > 0 || r.studyTimeMinutes > 0)).length;
    return {
      domainId: d.id,
      name: d.name,
      weight: d.weight,
      mastery,
      accuracy: attempted ? round((correct / attempted) * 100) : null,
      coverage: topics.length ? covered / topics.length : 0,
      questionsAttempted: attempted,
      contribution: round((mastery * d.weight) / totalWeight, 1),
    };
  });

  const weightedMastery = round(domains.reduce((s, d) => s + (d.mastery * d.weight) / totalWeight, 0));
  const topicsTotal = input.topics.length || 1;
  const coveredTopics = input.topics.filter((t) => {
    const m = masteryByTopic.get(t.id);
    return m && (m.questionsAttempted > 0 || m.studyTimeMinutes > 0);
  }).length;
  const coverage = coveredTopics / topicsTotal;

  const answered = input.mastery.reduce((s, m) => s + m.questionsAttempted, 0);
  const correct = input.mastery.reduce((s, m) => s + m.questionsCorrect, 0);
  const accuracy = answered ? round((correct / answered) * 100) : null;

  const mocks = [...input.mockAttempts]
    .filter((a) => a.completedAt && a.summary)
    .sort((a, b) => (b.completedAt as string).localeCompare(a.completedAt as string))
    .slice(0, W.recentMocks);
  const mockExamScore = mocks.length ? round(Math.max(...mocks.map((m) => m.summary!.score))) : null;

  // When a component has no data, fall back to weighted mastery so a fresh
  // learner is not punished twice, but mock exams count slightly less.
  const accuracyComponent = accuracy ?? weightedMastery;
  const mockComponent = mockExamScore ?? weightedMastery * 0.9;

  let readiness =
    W.weightedMastery * weightedMastery + W.coverage * coverage * 100 + W.accuracy * accuracyComponent + W.mockExam * mockComponent;
  readiness = Math.min(readiness, W.coverageCapFloor + W.coverageCapRange * coverage);
  readiness = round(clamp(readiness, 0, 100));

  const sorted = [...domains].sort((a, b) => b.mastery - a.mastery);
  const strongestDomain = sorted[0] ?? null;
  const weakestDomain = sorted.length ? sorted[sorted.length - 1] : null;

  const riskAreas = input.topics
    .map((t) => {
      const d = input.domains.find((x) => x.id === t.examDomainId)!;
      const m = masteryByTopic.get(t.id);
      return { topicId: t.id, topicName: t.name, domainName: d.name, mastery: m?.masteryScore ?? 0, weight: d.weight };
    })
    .filter((r) => r.mastery < 50)
    .sort((a, b) => b.weight * (100 - b.mastery) - a.weight * (100 - a.mastery))
    .slice(0, 5);

  return {
    readinessScore: readiness,
    readinessLabel: readinessLabelFor(readiness),
    weightedMastery,
    coverage: round(coverage, 3),
    accuracy,
    mockExamScore,
    questionsAnswered: answered,
    strongestDomain,
    weakestDomain,
    riskAreas,
    domains,
    passingScore: input.passingScore,
    gapToPass: Math.max(0, input.passingScore - readiness),
  };
}
