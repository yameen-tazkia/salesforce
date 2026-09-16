import { describe, expect, it } from "vitest";
import { aggregateDomainMastery, computeTopicMastery, reviewIntervalDaysFor } from "../mastery";
import { NOW, answer, log, masteryFor } from "./fixtures";

const T = "t-cm-milestones";

describe("MasteryEngine", () => {
  it("returns zero mastery with no evidence", () => {
    const m = masteryFor(T, []);
    expect(m.masteryScore).toBe(0);
    expect(m.accuracy).toBeNull();
    expect(m.questionsAttempted).toBe(0);
    expect(m.reviewDueAt).toBeNull();
  });

  it("is not simply correct/total: few attempts yield limited mastery", () => {
    const m = masteryFor(T, [answer({ topicId: T, isCorrect: true })]);
    expect(m.accuracy).toBe(100);
    expect(m.masteryScore).toBeLessThan(40);
    expect(m.masteryScore).toBeGreaterThan(0);
  });

  it("grows with consistent correct answers", () => {
    const few = masteryFor(T, Array.from({ length: 3 }, () => answer({ topicId: T, isCorrect: true })));
    const many = masteryFor(T, Array.from({ length: 12 }, () => answer({ topicId: T, isCorrect: true })));
    expect(many.masteryScore).toBeGreaterThan(few.masteryScore);
    expect(many.masteryScore).toBeGreaterThanOrEqual(85);
  });

  it("weights hard questions more than easy ones", () => {
    const easyRight = masteryFor(T, [
      ...Array.from({ length: 5 }, () => answer({ topicId: T, isCorrect: true, difficulty: "easy" })),
      ...Array.from({ length: 5 }, () => answer({ topicId: T, isCorrect: false, difficulty: "hard" })),
    ]);
    const hardRight = masteryFor(T, [
      ...Array.from({ length: 5 }, () => answer({ topicId: T, isCorrect: false, difficulty: "easy" })),
      ...Array.from({ length: 5 }, () => answer({ topicId: T, isCorrect: true, difficulty: "hard" })),
    ]);
    expect(hardRight.masteryScore).toBeGreaterThan(easyRight.masteryScore);
  });

  it("credits study time when practice evidence is thin", () => {
    const studied = masteryFor(T, [], [log(T, 30)]);
    expect(studied.masteryScore).toBeGreaterThan(0);
    expect(studied.masteryScore).toBeLessThanOrEqual(25);
    expect(studied.studyTimeMinutes).toBe(30);
    expect(studied.lastStudiedAt).not.toBeNull();
  });

  it("penalises false confidence", () => {
    const honest = masteryFor(T, Array.from({ length: 8 }, (_, i) => answer({ topicId: T, isCorrect: i % 2 === 0, confidence: 2 })));
    const cocky = masteryFor(T, Array.from({ length: 8 }, (_, i) => answer({ topicId: T, isCorrect: i % 2 === 0, confidence: 5 })));
    expect(cocky.masteryScore).toBeLessThan(honest.masteryScore);
    expect(cocky.confidence).toBe(5);
  });

  it("decays with time since last practice", () => {
    const answers = Array.from({ length: 10 }, () => answer({ topicId: T, isCorrect: true }));
    const fresh = computeTopicMastery({ userId: "u", topicId: T, domainId: "d", examVersionId: "e", answers, studyLogs: [], now: NOW });
    const stale = computeTopicMastery({
      userId: "u",
      topicId: T,
      domainId: "d",
      examVersionId: "e",
      answers,
      studyLogs: [],
      now: new Date(NOW.getTime() + 60 * 86400000),
    });
    expect(stale.masteryScore).toBeLessThan(fresh.masteryScore);
    expect(stale.masteryScore).toBeGreaterThanOrEqual(Math.floor(fresh.masteryScore * 0.75));
  });

  it("tracks streaks and difficulty performance", () => {
    const m = masteryFor(T, [
      answer({ topicId: T, isCorrect: false, answeredAt: "2026-09-10T00:00:00Z", difficulty: "hard" }),
      answer({ topicId: T, isCorrect: true, answeredAt: "2026-09-11T00:00:00Z" }),
      answer({ topicId: T, isCorrect: true, answeredAt: "2026-09-12T00:00:00Z" }),
    ]);
    expect(m.streak).toBe(2);
    expect(m.difficultyPerformance.hard).toEqual({ attempted: 1, correct: 0 });
    expect(m.difficultyPerformance.medium).toEqual({ attempted: 2, correct: 2 });
    expect(m.lastPracticedAt).toBe("2026-09-12T00:00:00Z");
  });

  it("schedules review sooner for low mastery", () => {
    expect(reviewIntervalDaysFor(10)).toBeLessThan(reviewIntervalDaysFor(90));
  });

  it("aggregates domain mastery counting uncovered topics as zero", () => {
    const strong = masteryFor(T, Array.from({ length: 12 }, () => answer({ topicId: T, isCorrect: true })));
    const agg = aggregateDomainMastery([strong], 4);
    expect(agg.masteryScore).toBeLessThanOrEqual(Math.ceil(strong.masteryScore / 4));
    expect(agg.topicsCovered).toBe(1);
    expect(agg.questionsAttempted).toBe(12);
  });
});
