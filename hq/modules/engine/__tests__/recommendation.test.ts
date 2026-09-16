import { describe, expect, it } from "vitest";
import { bucketByPriority, recommendTopics } from "../recommendation";
import { EXAM_DOMAINS, NOW, TOPICS, answer, masteryTable } from "./fixtures";

describe("StudyRecommendationEngine", () => {
  it("prioritises unstudied, heavily weighted topics when nothing is known", () => {
    const recs = recommendTopics({ topics: TOPICS, domains: EXAM_DOMAINS, mastery: masteryTable([]), answers: [], now: NOW });
    expect(recs[0].domainWeight).toBe(15);
    expect(recs[0].recommendedActivity).toBe("learn");
    expect(recs[0].reasons).toContain("Not studied yet");
    expect(recs.every((r) => r.priorityScore >= 0 && r.priorityScore <= 100)).toBe(true);
  });

  it("ranks a weak, heavily weighted topic above a strong one", () => {
    const answers = [
      ...Array.from({ length: 8 }, () => answer({ topicId: "t-cm-milestones", isCorrect: false })),
      ...Array.from({ length: 8 }, () => answer({ topicId: "t-cm-entitlements", isCorrect: true })),
    ];
    const recs = recommendTopics({ topics: TOPICS, domains: EXAM_DOMAINS, mastery: masteryTable(answers), answers, now: NOW });
    const milestones = recs.find((r) => r.topicId === "t-cm-milestones")!;
    const entitlements = recs.find((r) => r.topicId === "t-cm-entitlements")!;
    expect(milestones.priorityScore).toBeGreaterThan(entitlements.priorityScore);
    expect(milestones.reasons).toContain("Recent incorrect answers");
    expect(["review_incorrect", "learn_then_practice"]).toContain(milestones.recommendedActivity);
  });

  it("de-prioritises mastered, fresh topics", () => {
    const answers = Array.from({ length: 14 }, () => answer({ topicId: "t-cm-entitlements", isCorrect: true }));
    const recs = recommendTopics({ topics: TOPICS, domains: EXAM_DOMAINS, mastery: masteryTable(answers), answers, now: NOW });
    const ent = recs.find((r) => r.topicId === "t-cm-entitlements")!;
    expect(ent.mastery).toBeGreaterThanOrEqual(85);
    expect(recs.indexOf(ent)).toBeGreaterThan(recs.length / 2);
  });

  it("flags false confidence", () => {
    const answers = Array.from({ length: 8 }, (_, i) => answer({ topicId: "t-km-kcs", isCorrect: i % 3 === 0, confidence: 5 }));
    const recs = recommendTopics({ topics: TOPICS, domains: EXAM_DOMAINS, mastery: masteryTable(answers), answers, now: NOW });
    const kcs = recs.find((r) => r.topicId === "t-km-kcs")!;
    expect(kcs.components.calibration).toBe(100);
    expect(kcs.reasons).toContain("Confidence higher than accuracy");
  });

  it("boosts weight and gap when the exam is near", () => {
    const far = recommendTopics({ topics: TOPICS, domains: EXAM_DOMAINS, mastery: masteryTable([]), answers: [], now: NOW, targetExamDate: "2026-12-01T00:00:00Z" });
    const near = recommendTopics({ topics: TOPICS, domains: EXAM_DOMAINS, mastery: masteryTable([]), answers: [], now: NOW, targetExamDate: "2026-09-25T00:00:00Z" });
    expect(near[0].priorityScore).toBeGreaterThanOrEqual(far[0].priorityScore);
    expect(near[0].reasons).toContain("Exam approaching");
  });

  it("returns a reason and duration for every topic", () => {
    const recs = recommendTopics({ topics: TOPICS, domains: EXAM_DOMAINS, mastery: masteryTable([]), answers: [], now: NOW });
    expect(recs).toHaveLength(TOPICS.length);
    for (const r of recs) {
      expect(r.reason.length).toBeGreaterThan(0);
      expect(r.recommendedDuration).toBeGreaterThan(0);
    }
    const buckets = bucketByPriority(recs);
    expect(buckets.high.length + buckets.medium.length + buckets.low.length).toBe(recs.length);
  });
});
