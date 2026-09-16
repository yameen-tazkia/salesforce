/**
 * Adaptive preparation phase — replaces "Week 1, Week 2" with a phase
 * derived from what the learner has actually done.
 */

export type PreparationPhase = "discovery" | "foundation" | "strengthening" | "exam_readiness" | "final_preparation";

export interface PhaseInput {
  coverage: number; // 0-1 fraction of topics with any evidence
  averageMastery: number; // 0-100 weighted mastery
  questionsAnswered: number;
  mockExamsCompleted: number;
  daysRemaining: number | null;
}

export interface PhaseResult {
  phase: PreparationPhase;
  label: string;
  goal: string;
  description: string;
  /** Suggested mix for mixed sessions, sums to 1. */
  mix: { learn: number; practice: number; review: number; flashcards: number };
  recommendMockExam: boolean;
}

export const PHASE_THRESHOLDS = {
  discoveryMaxCoverage: 0.3,
  discoveryMaxQuestions: 15,
  foundationMaxMastery: 45,
  strengtheningMaxMastery: 65,
  strengtheningMinCoverage: 0.85,
  finalPrepDays: 14,
  finalPrepMinCoverage: 0.6,
} as const;

export function determinePhase(input: PhaseInput): PhaseResult {
  const T = PHASE_THRESHOLDS;
  const { coverage, averageMastery, questionsAnswered, mockExamsCompleted, daysRemaining } = input;

  if (daysRemaining !== null && daysRemaining <= T.finalPrepDays && coverage >= T.finalPrepMinCoverage) {
    return {
      phase: "final_preparation",
      label: "Final preparation",
      goal: "High-value weaknesses, mock exams and confidence calibration.",
      description: `Your exam is ${daysRemaining} day${daysRemaining === 1 ? "" : "s"} away. Sessions now prioritise heavily weighted weak topics, timed mixed practice and calibration.`,
      mix: { learn: 0.1, practice: 0.5, review: 0.25, flashcards: 0.15 },
      recommendMockExam: true,
    };
  }

  if (coverage < T.discoveryMaxCoverage || questionsAnswered < T.discoveryMaxQuestions) {
    return {
      phase: "discovery",
      label: "Discovery",
      goal: "Coverage and baseline assessment.",
      description: "The system has limited performance data. Sessions sample questions across every domain to find where you stand.",
      mix: { learn: 0.2, practice: 0.6, review: 0.1, flashcards: 0.1 },
      recommendMockExam: false,
    };
  }

  if (averageMastery < T.foundationMaxMastery) {
    return {
      phase: "foundation",
      label: "Foundation",
      goal: "Build core knowledge.",
      description: "You have started studying but mastery is still low. Sessions lean on learning and guided practice in the weakest, highest-weight topics.",
      mix: { learn: 0.35, practice: 0.4, review: 0.1, flashcards: 0.15 },
      recommendMockExam: false,
    };
  }

  if (averageMastery < T.strengtheningMaxMastery || coverage < T.strengtheningMinCoverage) {
    return {
      phase: "strengthening",
      label: "Strengthening",
      goal: "Target weaknesses and scenario practice.",
      description: "You have broad coverage. Sessions target weak topics with scenario questions and review of recent mistakes.",
      mix: { learn: 0.2, practice: 0.45, review: 0.2, flashcards: 0.15 },
      recommendMockExam: mockExamsCompleted === 0,
    };
  }

  return {
    phase: "exam_readiness",
    label: "Exam readiness",
    goal: "Difficult scenarios, mixed questions and timed practice.",
    description: "High coverage and solid mastery. Sessions mix domains, raise difficulty and add timed practice to build exam stamina.",
    mix: { learn: 0.1, practice: 0.5, review: 0.25, flashcards: 0.15 },
    recommendMockExam: true,
  };
}
