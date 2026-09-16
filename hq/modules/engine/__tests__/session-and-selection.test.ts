import { describe, expect, it } from "vitest";
import { selectQuestions } from "../adaptive-selector";
import { buildMockExam, allocateByWeight, isAnswerCorrect, summariseAttempt } from "../exam-builder";
import { determinePhase } from "../phase";
import { recommendTopics } from "../recommendation";
import { buildSession } from "../session-builder";
import { scheduleReview, initialFlashcardState, isDue } from "../spaced-repetition";
import { analyzeCalibration } from "../confidence";
import { EXAM_DOMAINS, FLASHCARDS, NOW, PRACTICE_QUESTIONS, RESOURCES, TOPICS, answer, masteryTable } from "./fixtures";

describe("Adaptive selection", () => {
  it("prefers unseen questions from high-priority topics and keeps topic diversity", () => {
    const answers = Array.from({ length: 6 }, () => answer({ topicId: "t-cm-milestones", isCorrect: false }));
    const mastery = masteryTable(answers);
    const recs = recommendTopics({ topics: TOPICS, domains: EXAM_DOMAINS, mastery, answers, now: NOW });
    const picked = selectQuestions({ questions: PRACTICE_QUESTIONS, recommendations: recs, mastery, answers, count: 10, now: NOW, seed: 7 });
    expect(picked).toHaveLength(10);
    const perTopic = new Map<string, number>();
    for (const p of picked) perTopic.set(p.question.topicId, (perTopic.get(p.question.topicId) ?? 0) + 1);
    expect(Math.max(...perTopic.values())).toBeLessThanOrEqual(5);
  });

  it("avoids questions answered correctly in the last few days", () => {
    const q = PRACTICE_QUESTIONS.find((x) => x.topicId === "t-sd-topics-actions")!;
    const answers = [answer({ topicId: q.topicId, isCorrect: true, questionId: q.id, answeredAt: NOW.toISOString() })];
    const mastery = masteryTable(answers);
    const recs = recommendTopics({ topics: TOPICS, domains: EXAM_DOMAINS, mastery, answers, now: NOW });
    const picked = selectQuestions({ questions: PRACTICE_QUESTIONS, recommendations: recs, mastery, answers, count: 1, topicIds: [q.topicId], now: NOW, seed: 1 });
    expect(picked.find((p) => p.question.id === q.id)).toBeUndefined();
  });
});

describe("Mock exam builder", () => {
  it("allocates by weight using largest remainder", () => {
    const alloc = allocateByWeight(EXAM_DOMAINS, 60);
    expect([...alloc.values()].reduce((a, b) => a + b, 0)).toBe(60);
    expect(alloc.get("d-asc-s25-agentforce-service-solution-design")).toBe(9);
    expect(alloc.get("d-asc-s25-integrations")).toBe(6);
  });

  it("builds an exam and reports shortfall against the bank", () => {
    const plan = buildMockExam({ questions: PRACTICE_QUESTIONS, domains: EXAM_DOMAINS, answers: [], questionCount: 60, seed: 3 });
    expect(plan.total).toBe(Math.min(60, PRACTICE_QUESTIONS.length));
    expect(new Set(plan.questionIds).size).toBe(plan.total);
    expect(plan.allocations).toHaveLength(8);
    expect(plan.shortfall).toBe(Math.max(0, 60 - PRACTICE_QUESTIONS.length));
  });

  it("scores answers and summarises attempts", () => {
    const q = PRACTICE_QUESTIONS.find((x) => x.questionType === "multiple_select")!;
    expect(isAnswerCorrect(q, [...q.correctOptionIds].reverse())).toBe(true);
    expect(isAnswerCorrect(q, q.correctOptionIds.slice(0, 1))).toBe(false);
    const qs = PRACTICE_QUESTIONS.slice(0, 4);
    const answers = qs.slice(0, 3).map((x, i) => answer({ topicId: x.topicId, isCorrect: i !== 1, questionId: x.id }));
    const s = summariseAttempt({ questions: qs, answers, startedAt: "2026-09-16T10:00:00Z", completedAt: "2026-09-16T10:30:00Z" });
    expect(s.total).toBe(4);
    expect(s.answered).toBe(3);
    expect(s.correct).toBe(2);
    expect(s.score).toBe(50);
    expect(s.durationSeconds).toBe(1800);
  });
});

describe("Phase", () => {
  it("moves through phases as evidence grows", () => {
    expect(determinePhase({ coverage: 0.1, averageMastery: 0, questionsAnswered: 2, mockExamsCompleted: 0, daysRemaining: null }).phase).toBe("discovery");
    expect(determinePhase({ coverage: 0.5, averageMastery: 30, questionsAnswered: 40, mockExamsCompleted: 0, daysRemaining: null }).phase).toBe("foundation");
    expect(determinePhase({ coverage: 0.7, averageMastery: 55, questionsAnswered: 80, mockExamsCompleted: 0, daysRemaining: null }).phase).toBe("strengthening");
    expect(determinePhase({ coverage: 0.95, averageMastery: 75, questionsAnswered: 200, mockExamsCompleted: 1, daysRemaining: null }).phase).toBe("exam_readiness");
    expect(determinePhase({ coverage: 0.9, averageMastery: 60, questionsAnswered: 120, mockExamsCompleted: 0, daysRemaining: 10 }).phase).toBe("final_preparation");
  });
});

describe("Session builder", () => {
  it("fills a 30-minute mixed session from weaknesses", () => {
    const answers = Array.from({ length: 10 }, () => answer({ topicId: "t-cm-milestones", isCorrect: false }));
    const mastery = masteryTable(answers);
    const recs = recommendTopics({ topics: TOPICS, domains: EXAM_DOMAINS, mastery, answers, now: NOW });
    const phase = determinePhase({ coverage: 0.3, averageMastery: 20, questionsAnswered: 10, mockExamsCompleted: 0, daysRemaining: null });
    const plan = buildSession({
      durationMinutes: 30,
      mode: "mixed",
      phase,
      recommendations: recs,
      topics: TOPICS,
      questions: PRACTICE_QUESTIONS,
      flashcards: FLASHCARDS,
      flashcardDueIds: new Set(FLASHCARDS.slice(0, 5).map((f) => f.id)),
      resources: RESOURCES,
      mastery,
      answers,
      now: NOW,
      seed: 11,
    });
    expect(plan.items.length).toBeGreaterThanOrEqual(2);
    expect(plan.totalMinutes).toBeLessThanOrEqual(34);
    expect(plan.totalMinutes).toBeGreaterThanOrEqual(20);
    const kinds = plan.items.map((i) => i.kind);
    expect(kinds).toContain("practice");
    expect(plan.topicIds.length).toBeGreaterThan(0);
    const practice = plan.items.find((i) => i.kind === "practice")!;
    expect((practice.payload.questionIds as string[]).length).toBeGreaterThan(0);
  });

  it("honours a forced focus topic", () => {
    const mastery = masteryTable([]);
    const recs = recommendTopics({ topics: TOPICS, domains: EXAM_DOMAINS, mastery, answers: [], now: NOW });
    const phase = determinePhase({ coverage: 0, averageMastery: 0, questionsAnswered: 0, mockExamsCompleted: 0, daysRemaining: null });
    const plan = buildSession({
      durationMinutes: 15,
      mode: "mixed",
      phase,
      recommendations: recs,
      topics: TOPICS,
      questions: PRACTICE_QUESTIONS,
      flashcards: FLASHCARDS,
      flashcardDueIds: new Set(),
      resources: RESOURCES,
      mastery,
      answers: [],
      focusTopicId: "t-int-cti",
      now: NOW,
      seed: 2,
    });
    expect(plan.topicIds[0]).toBe("t-int-cti");
  });
});

describe("Spaced repetition", () => {
  it("schedules intervals by rating", () => {
    let s = initialFlashcardState("u", "fc-001", "t-x", NOW);
    expect(isDue(s, NOW)).toBe(true);
    s = scheduleReview(s, "good", NOW);
    expect(s.intervalDays).toBe(1);
    s = scheduleReview(s, "good", NOW);
    expect(s.intervalDays).toBe(3);
    s = scheduleReview(s, "good", NOW);
    expect(s.intervalDays).toBeGreaterThan(3);
    const again = scheduleReview(s, "again", NOW);
    expect(again.lapses).toBe(1);
    expect(again.repetitions).toBe(0);
    expect(new Date(again.nextReviewAt).getTime() - NOW.getTime()).toBe(10 * 60000);
    const easy = scheduleReview(s, "easy", NOW);
    expect(easy.intervalDays).toBeGreaterThan(s.intervalDays);
    expect(easy.easeFactor).toBeGreaterThan(s.easeFactor);
  });
});

describe("Confidence calibration", () => {
  it("detects false confidence", () => {
    const a = Array.from({ length: 10 }, (_, i) => answer({ topicId: "t-km-kcs", isCorrect: i < 4, confidence: 5 }));
    const c = analyzeCalibration(a, "Knowledge Management");
    expect(c.flag).toBe("false_confidence");
    expect(c.message).toContain("Knowledge Management");
    expect(c.calibrationGap).toBeGreaterThan(0);
  });
  it("detects under-confidence and insufficient data", () => {
    const a = Array.from({ length: 10 }, () => answer({ topicId: "t-km-kcs", isCorrect: true, confidence: 2 }));
    expect(analyzeCalibration(a).flag).toBe("under_confidence");
    expect(analyzeCalibration(a.slice(0, 2)).flag).toBe("insufficient_data");
  });
});
