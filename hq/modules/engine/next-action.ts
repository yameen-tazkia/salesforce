import type { CalibrationAnalysis } from "./confidence";
import type { PhaseResult } from "./phase";
import type { ReadinessResult } from "./readiness";
import type { TopicRecommendation } from "./recommendation";

/**
 * Next best action — one sentence and one CTA, generated from the engines.
 * Never hardcoded in the UI.
 */

export interface NextAction {
  headline: string;
  detail: string;
  cta: { label: string; href: string };
  kind: "session" | "practice" | "learn" | "review" | "flashcards" | "mock_exam";
  topicId: string | null;
}

export function nextBestAction(params: {
  certSlug: string;
  readiness: ReadinessResult;
  phase: PhaseResult;
  recommendations: TopicRecommendation[];
  calibration: CalibrationAnalysis;
  flashcardsDue: number;
  daysRemaining: number | null;
  preferredSessionMinutes: number;
}): NextAction {
  const { certSlug, readiness, phase, recommendations, calibration, flashcardsDue, daysRemaining, preferredSessionMinutes } = params;
  const base = `/certifications/${certSlug}`;
  const top = recommendations[0];

  if (readiness.questionsAnswered < 8) {
    return {
      headline: "Take a baseline assessment.",
      detail: "Answer a short mixed set across all eight domains so the engine can find your real weak areas.",
      cta: { label: "Start baseline (10 questions)", href: `${base}/practice?mode=baseline` },
      kind: "practice",
      topicId: null,
    };
  }

  if (phase.recommendMockExam && daysRemaining !== null && daysRemaining <= 7 && readiness.mockExamScore === null) {
    return {
      headline: "Sit a timed mock exam.",
      detail: `Your exam is in ${daysRemaining} day${daysRemaining === 1 ? "" : "s"} and you have not yet completed a full simulation.`,
      cta: { label: "Start mock exam", href: `${base}/mock-exams` },
      kind: "mock_exam",
      topicId: null,
    };
  }

  if (calibration.flag === "false_confidence" && top) {
    return {
      headline: `Your confidence is higher than your accuracy.`,
      detail: `${calibration.message} Start with ${top.topicName}.`,
      cta: { label: `Learn ${top.topicName}`, href: `${base}/topics/${top.topicId}` },
      kind: "learn",
      topicId: top.topicId,
    };
  }

  if (top) {
    const why = top.reasons.slice(0, 2).join(" and ").toLowerCase();
    switch (top.recommendedActivity) {
      case "learn":
        return {
          headline: `You have not studied ${top.topicName} yet.`,
          detail: `${top.domainName} carries ${top.domainWeight}% of the exam. Read the overview, then try a few questions.`,
          cta: { label: `Learn ${top.topicName}`, href: `${base}/topics/${top.topicId}` },
          kind: "learn",
          topicId: top.topicId,
        };
      case "review_incorrect":
        return {
          headline: `Review your recent mistakes in ${top.topicName}.`,
          detail: `Recent accuracy is low (${why}). Re-read the explanations before practising again.`,
          cta: { label: "Review mistakes", href: `${base}/practice?mode=review&topic=${top.topicId}` },
          kind: "review",
          topicId: top.topicId,
        };
      case "flashcards":
        return {
          headline: `Refresh ${top.topicName} with flashcards.`,
          detail: `Mastery is solid but it has been a while (${why}). ${flashcardsDue > 0 ? `${flashcardsDue} cards are due.` : ""}`.trim(),
          cta: { label: "Review flashcards", href: `${base}/flashcards?topic=${top.topicId}` },
          kind: "flashcards",
          topicId: top.topicId,
        };
      case "practice":
        return {
          headline: `Practise ${top.topicName}.`,
          detail: `Mastery ${top.mastery}% (${why}). A few scenario questions will move it.`,
          cta: { label: `Practise ${top.topicName}`, href: `${base}/practice?topic=${top.topicId}` },
          kind: "practice",
          topicId: top.topicId,
        };
      case "learn_then_practice":
      default:
        return {
          headline: `Start a ${preferredSessionMinutes}-minute session on ${top.topicName}.`,
          detail: `Mastery ${top.mastery}% in a ${top.domainWeight}% domain (${why}).`,
          cta: { label: `Start ${preferredSessionMinutes}-min session`, href: `${base}/study?topic=${top.topicId}&minutes=${preferredSessionMinutes}` },
          kind: "session",
          topicId: top.topicId,
        };
    }
  }

  return {
    headline: "Keep your readiness warm.",
    detail: "Everything is covered. Run a mixed session to keep mastery from decaying.",
    cta: { label: "Start mixed session", href: `${base}/study` },
    kind: "session",
    topicId: null,
  };
}
