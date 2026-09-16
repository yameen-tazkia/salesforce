import { describe, expect, it } from "vitest";
import { computeReadiness, readinessLabelFor } from "../readiness";
import { EXAM_DOMAINS, TOPICS, answer, masteryTable } from "./fixtures";
import type { PracticeAttempt } from "@/modules/core/types";

function readiness(answers = [] as ReturnType<typeof answer>[], mocks: PracticeAttempt[] = []) {
  return computeReadiness({ domains: EXAM_DOMAINS, topics: TOPICS, mastery: masteryTable(answers), mockAttempts: mocks, passingScore: 78 });
}

describe("ReadinessEngine", () => {
  it("starts at zero with no evidence", () => {
    const r = readiness();
    expect(r.readinessScore).toBe(0);
    expect(r.readinessLabel).toBe("Getting started");
    expect(r.coverage).toBe(0);
    expect(r.gapToPass).toBe(78);
  });

  it("caps readiness when coverage is low even with perfect answers in one topic", () => {
    const answers = Array.from({ length: 15 }, () => answer({ topicId: "t-cm-milestones", isCorrect: true }));
    const r = readiness(answers);
    expect(r.readinessScore).toBeLessThan(45);
    expect(r.weakestDomain).not.toBeNull();
    expect(r.strongestDomain?.domainId).toBe("d-asc-s25-case-management");
  });

  it("weights domains by exam weighting", () => {
    // Same effort in a 15% domain vs a 10% domain → higher readiness for the heavier one.
    const heavy = readiness(Array.from({ length: 10 }, () => answer({ topicId: "t-sd-topics-actions", isCorrect: true })));
    const light = readiness(Array.from({ length: 10 }, () => answer({ topicId: "t-int-cti", isCorrect: true })));
    expect(heavy.weightedMastery).toBeGreaterThan(light.weightedMastery);
  });

  it("rises with broad coverage and includes mock exam performance", () => {
    const answers = TOPICS.flatMap((t) => Array.from({ length: 6 }, () => answer({ topicId: t.id, isCorrect: true })));
    const base = readiness(answers);
    expect(base.coverage).toBe(1);
    expect(base.readinessScore).toBeGreaterThan(70);
    const withMock = readiness(answers, [
      {
        id: "m1",
        userId: "u",
        certificationId: "c",
        examVersionId: "e",
        mode: "mock_exam",
        questionIds: [],
        currentIndex: 0,
        flaggedQuestionIds: [],
        timeLimitMinutes: 105,
        sessionId: null,
        startedAt: "2026-09-01T00:00:00Z",
        completedAt: "2026-09-01T01:00:00Z",
        summary: { score: 95, correct: 57, answered: 60, total: 60, durationSeconds: 3600, domainBreakdown: [] },
      },
    ]);
    expect(withMock.mockExamScore).toBe(95);
    expect(withMock.readinessScore).toBeGreaterThan(base.readinessScore);
  });

  it("lists risk areas prioritised by weight × gap", () => {
    const r = readiness(Array.from({ length: 6 }, () => answer({ topicId: "t-ik-metrics-kpis", isCorrect: true })));
    expect(r.riskAreas.length).toBeGreaterThan(0);
    expect(r.riskAreas[0].weight).toBeGreaterThanOrEqual(r.riskAreas[r.riskAreas.length - 1].weight);
  });

  it("labels bands", () => {
    expect(readinessLabelFor(10)).toBe("Getting started");
    expect(readinessLabelFor(50)).toBe("Progressing");
    expect(readinessLabelFor(85)).toBe("Exam ready");
  });
});
