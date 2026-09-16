import type {
  ExamDomain,
  PracticeAnswer,
  RecommendedActivity,
  Topic,
  UserTopicMastery,
} from "@/modules/core/types";
import { clamp, daysBetween, round } from "@/lib/utils";

/**
 * StudyRecommendationEngine — answers "what should I study next, and why?"
 *
 * Each topic receives a priority score (0-100) from weighted, explainable
 * components. The weights and thresholds are data so the algorithm can be
 * tuned without touching the UI. Components are also returned so the UI can
 * explain the reasoning.
 */

export const RECOMMENDATION_WEIGHTS = {
  gap: 0.3, // 100 - mastery
  examWeight: 0.2, // domain weight relative to the heaviest domain
  recentErrors: 0.15, // share of recent answers that were wrong
  staleness: 0.12, // days since last activity, capped
  coverage: 0.1, // never studied
  calibration: 0.05, // false confidence
  improvement: -0.08, // recently improving → lower priority
  stalenessCapDays: 21,
  recentWindow: 8,
  /** Below this many attempts a topic is "thinly evidenced" and gets a nudge. */
  thinEvidenceAttempts: 4,
  thinEvidenceBonus: 6,
  /** Mastered and fresh topics are de-prioritised. */
  masteredThreshold: 85,
  masteredMultiplier: 0.5,
  /** Exam proximity boosts gap and weight components. */
  examSoonDays: 21,
  examSoonBoost: 1.25,
} as const;

export interface RecommendationInput {
  topics: Topic[];
  domains: ExamDomain[];
  mastery: UserTopicMastery[];
  /** All answers for the certification (any order). */
  answers: PracticeAnswer[];
  targetExamDate?: string | null;
  now?: Date;
}

export interface RecommendationComponents {
  gap: number;
  examWeight: number;
  recentErrors: number;
  staleness: number;
  coverage: number;
  calibration: number;
  improvement: number;
}

export interface TopicRecommendation {
  topicId: string;
  topicName: string;
  domainId: string;
  domainName: string;
  domainWeight: number;
  mastery: number;
  priorityScore: number;
  reason: string;
  reasons: string[];
  recommendedDuration: number;
  recommendedActivity: RecommendedActivity;
  components: RecommendationComponents;
}

function activityFor(m: UserTopicMastery | undefined, comps: RecommendationComponents): RecommendedActivity {
  if (!m || (m.questionsAttempted === 0 && m.studyTimeMinutes === 0)) return "learn";
  if (comps.calibration > 0) return "learn_then_practice";
  if (comps.recentErrors >= 50 && m.questionsAttempted >= 3) return "review_incorrect";
  if (m.masteryScore < 40) return "learn_then_practice";
  if (m.masteryScore >= 70 && comps.staleness >= 50) return "flashcards";
  return "practice";
}

function durationFor(mastery: number, activity: RecommendedActivity): number {
  if (activity === "flashcards") return 10;
  if (activity === "review_incorrect") return 15;
  if (mastery < 30) return 30;
  if (mastery < 60) return 20;
  return 15;
}

export function recommendTopics(input: RecommendationInput): TopicRecommendation[] {
  const W = RECOMMENDATION_WEIGHTS;
  const now = input.now ?? new Date();
  const domainById = new Map(input.domains.map((d) => [d.id, d]));
  const masteryByTopic = new Map(input.mastery.map((m) => [m.topicId, m]));
  const maxWeight = Math.max(1, ...input.domains.map((d) => d.weight));
  const daysRemaining = input.targetExamDate ? daysBetween(now, new Date(input.targetExamDate)) : null;
  const examSoon = daysRemaining !== null && daysRemaining >= 0 && daysRemaining <= W.examSoonDays;

  const answersByTopic = new Map<string, PracticeAnswer[]>();
  for (const a of [...input.answers].sort((x, y) => x.answeredAt.localeCompare(y.answeredAt))) {
    const list = answersByTopic.get(a.topicId) ?? [];
    list.push(a);
    answersByTopic.set(a.topicId, list);
  }

  const out: TopicRecommendation[] = [];

  for (const topic of input.topics) {
    const domain = domainById.get(topic.examDomainId);
    if (!domain) continue;
    const m = masteryByTopic.get(topic.id);
    const mastery = m?.masteryScore ?? 0;
    const attempted = m?.questionsAttempted ?? 0;
    const studied = (m?.studyTimeMinutes ?? 0) > 0 || attempted > 0;

    const gap = 100 - mastery;
    const examWeight = (domain.weight / maxWeight) * 100;

    const topicAnswers = answersByTopic.get(topic.id) ?? [];
    const recent = topicAnswers.slice(-W.recentWindow);
    const recentErrors = recent.length > 0 ? (recent.filter((a) => !a.isCorrect).length / recent.length) * 100 : 0;

    const lastActivity = [m?.lastPracticedAt, m?.lastStudiedAt].filter(Boolean).sort().at(-1) as string | undefined;
    const staleness = lastActivity
      ? clamp((daysBetween(new Date(lastActivity), now) / W.stalenessCapDays) * 100, 0, 100)
      : 100;

    const coverage = studied ? 0 : 100;

    const calibration =
      m && m.confidence !== null && m.accuracy !== null && m.confidence >= 3.8 && m.accuracy < 60 && attempted >= 3 ? 100 : 0;

    // Improvement: compare accuracy of last window vs previous window.
    let improvement = 0;
    if (topicAnswers.length >= W.recentWindow * 2) {
      const prev = topicAnswers.slice(-W.recentWindow * 2, -W.recentWindow);
      const prevAcc = prev.filter((a) => a.isCorrect).length / prev.length;
      const recAcc = recent.filter((a) => a.isCorrect).length / recent.length;
      improvement = clamp((recAcc - prevAcc) * 100, 0, 100);
    }

    const boost = examSoon ? W.examSoonBoost : 1;
    let score =
      W.gap * gap * boost +
      W.examWeight * examWeight * boost +
      W.recentErrors * recentErrors +
      W.staleness * staleness +
      W.coverage * coverage +
      W.calibration * calibration +
      W.improvement * improvement;

    if (attempted > 0 && attempted < W.thinEvidenceAttempts) score += W.thinEvidenceBonus;
    if (mastery >= W.masteredThreshold && staleness < 50) score *= W.masteredMultiplier;

    score = round(clamp(score, 0, 100));

    const components: RecommendationComponents = {
      gap: round(gap),
      examWeight: round(examWeight),
      recentErrors: round(recentErrors),
      staleness: round(staleness),
      coverage,
      calibration,
      improvement: round(improvement),
    };

    const reasons: string[] = [];
    if (!studied) reasons.push("Not studied yet");
    else if (mastery < 40) reasons.push("Low mastery");
    else if (mastery < 65) reasons.push("Developing mastery");
    if (domain.weight >= 13) reasons.push("High exam weighting");
    else if (domain.weight >= 12) reasons.push("Significant exam weighting");
    if (recentErrors >= 50 && recent.length >= 2) reasons.push("Recent incorrect answers");
    if (studied && staleness >= 60) reasons.push("Not practised recently");
    if (calibration > 0) reasons.push("Confidence higher than accuracy");
    if (attempted > 0 && attempted < W.thinEvidenceAttempts) reasons.push("Few questions attempted");
    if (improvement >= 25) reasons.push("Improving — lower priority");
    if (examSoon) reasons.push("Exam approaching");
    if (reasons.length === 0) reasons.push(mastery >= W.masteredThreshold ? "Maintain mastery" : "Keep building");

    const activity = activityFor(m, components);

    out.push({
      topicId: topic.id,
      topicName: topic.name,
      domainId: domain.id,
      domainName: domain.name,
      domainWeight: domain.weight,
      mastery,
      priorityScore: score,
      reason: reasons.slice(0, 3).join(" + "),
      reasons,
      recommendedDuration: durationFor(mastery, activity),
      recommendedActivity: activity,
      components,
    });
  }

  return out.sort((a, b) => b.priorityScore - a.priorityScore || a.mastery - b.mastery || a.topicName.localeCompare(b.topicName));
}

export const ACTIVITY_LABELS: Record<RecommendedActivity, string> = {
  learn: "Learn",
  learn_then_practice: "Learn, then practise",
  practice: "Practise",
  review_incorrect: "Review mistakes",
  flashcards: "Flashcards",
  mock_exam: "Mock exam",
};

/** Bucket recommendations for the Weak Areas page. */
export function bucketByPriority(recs: TopicRecommendation[]): { high: TopicRecommendation[]; medium: TopicRecommendation[]; low: TopicRecommendation[] } {
  return {
    high: recs.filter((r) => r.priorityScore >= 60),
    medium: recs.filter((r) => r.priorityScore >= 40 && r.priorityScore < 60),
    low: recs.filter((r) => r.priorityScore < 40),
  };
}
