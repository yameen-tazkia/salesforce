import type { PracticeAnswer } from "@/modules/core/types";
import { avg, round } from "@/lib/utils";

/**
 * Confidence calibration: compares what the learner believed with what
 * actually happened. Detects false confidence (high confidence, low
 * accuracy) and under-confidence (low confidence, high accuracy).
 */

export interface CalibrationLevel {
  confidence: 1 | 2 | 3 | 4 | 5;
  label: string;
  answered: number;
  accuracy: number | null;
}

export type CalibrationFlag = "false_confidence" | "under_confidence" | "well_calibrated" | "insufficient_data";

export interface CalibrationAnalysis {
  rated: number;
  averageConfidence: number | null; // 1-5
  accuracyOfRated: number | null; // 0-100
  /** Positive = overconfident; negative = underconfident. Range roughly -100..100. */
  calibrationGap: number | null;
  levels: CalibrationLevel[];
  flag: CalibrationFlag;
  message: string;
}

export const CONFIDENCE_LABELS: Record<1 | 2 | 3 | 4 | 5, string> = {
  1: "Guessing",
  2: "Low",
  3: "Moderate",
  4: "High",
  5: "Certain",
};

export const CALIBRATION_THRESHOLDS = {
  minRated: 5,
  falseConfidenceMinConfidence: 3.8,
  falseConfidenceMaxAccuracy: 65,
  underConfidenceMaxConfidence: 2.4,
  underConfidenceMinAccuracy: 80,
} as const;

export function analyzeCalibration(answers: PracticeAnswer[], context?: string): CalibrationAnalysis {
  const rated = answers.filter((a): a is PracticeAnswer & { confidence: 1 | 2 | 3 | 4 | 5 } => a.confidence !== null);
  const levels: CalibrationLevel[] = ([1, 2, 3, 4, 5] as const).map((c) => {
    const rows = rated.filter((a) => a.confidence === c);
    return {
      confidence: c,
      label: CONFIDENCE_LABELS[c],
      answered: rows.length,
      accuracy: rows.length > 0 ? round((rows.filter((a) => a.isCorrect).length / rows.length) * 100) : null,
    };
  });

  if (rated.length < CALIBRATION_THRESHOLDS.minRated) {
    return {
      rated: rated.length,
      averageConfidence: rated.length ? round(avg(rated.map((a) => a.confidence)), 2) : null,
      accuracyOfRated: rated.length ? round((rated.filter((a) => a.isCorrect).length / rated.length) * 100) : null,
      calibrationGap: null,
      levels,
      flag: "insufficient_data",
      message: "Rate your confidence on a few more questions to unlock calibration insights.",
    };
  }

  const averageConfidence = round(avg(rated.map((a) => a.confidence)), 2);
  const accuracyOfRated = round((rated.filter((a) => a.isCorrect).length / rated.length) * 100);
  // Map 1..5 confidence to an expected accuracy 20..100 and compare.
  const expected = ((averageConfidence - 1) / 4) * 80 + 20;
  const calibrationGap = round(expected - accuracyOfRated);

  const where = context ? ` in ${context}` : "";
  let flag: CalibrationFlag = "well_calibrated";
  let message = `Your confidence tracks your accuracy${where}. Keep rating honestly.`;
  if (
    averageConfidence >= CALIBRATION_THRESHOLDS.falseConfidenceMinConfidence &&
    accuracyOfRated < CALIBRATION_THRESHOLDS.falseConfidenceMaxAccuracy
  ) {
    flag = "false_confidence";
    message = `You're showing high confidence but inconsistent accuracy${where}. Consider revisiting the fundamentals before more practice.`;
  } else if (
    averageConfidence <= CALIBRATION_THRESHOLDS.underConfidenceMaxConfidence &&
    accuracyOfRated >= CALIBRATION_THRESHOLDS.underConfidenceMinAccuracy
  ) {
    flag = "under_confidence";
    message = `You know more than you think${where}: low confidence but high accuracy. Trust your reasoning and move to harder questions.`;
  }

  return { rated: rated.length, averageConfidence, accuracyOfRated, calibrationGap, levels, flag, message };
}
