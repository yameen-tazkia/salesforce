import type { PracticeAnswer, StudyLog, UserTopicMastery } from "@/modules/core/types";
import { EXAM_DOMAINS, TOPICS } from "@/data/seed/blueprint";
import { PRACTICE_QUESTIONS } from "@/data/seed/questions";
import { FLASHCARDS } from "@/data/seed/flashcards";
import { RESOURCES } from "@/data/seed/resources";
import { computeTopicMastery } from "../mastery";

export const USER = "u-test";
export const NOW = new Date("2026-09-16T12:00:00.000Z");
export { EXAM_DOMAINS, TOPICS, PRACTICE_QUESTIONS, FLASHCARDS, RESOURCES };

let n = 0;
export function answer(partial: Partial<PracticeAnswer> & { topicId: string; isCorrect: boolean }): PracticeAnswer {
  n += 1;
  const topic = TOPICS.find((t) => t.id === partial.topicId)!;
  const q = PRACTICE_QUESTIONS.find((x) => x.topicId === partial.topicId);
  return {
    id: `a-${n}`,
    attemptId: "att-1",
    userId: USER,
    questionId: partial.questionId ?? q?.id ?? `q-${n}`,
    topicId: partial.topicId,
    domainId: topic.examDomainId,
    difficulty: partial.difficulty ?? "medium",
    selectedOptionIds: ["a"],
    isCorrect: partial.isCorrect,
    confidence: partial.confidence ?? null,
    timeSpentSeconds: 60,
    answeredAt: partial.answeredAt ?? new Date(NOW.getTime() - n * 60000).toISOString(),
  };
}

export function log(topicId: string, minutes: number, at = NOW.toISOString()): StudyLog {
  n += 1;
  const topic = TOPICS.find((t) => t.id === topicId)!;
  return { id: `l-${n}`, userId: USER, certificationId: "cert-agentforce-service-consultant", topicId, domainId: topic.examDomainId, kind: "learn", minutes, sessionId: null, at };
}

export function masteryFor(topicId: string, answers: PracticeAnswer[], logs: StudyLog[] = []): UserTopicMastery {
  const topic = TOPICS.find((t) => t.id === topicId)!;
  return computeTopicMastery({
    userId: USER,
    topicId,
    domainId: topic.examDomainId,
    examVersionId: topic.examVersionId,
    answers: answers.filter((a) => a.topicId === topicId),
    studyLogs: logs.filter((l) => l.topicId === topicId),
    now: NOW,
  });
}

export function masteryTable(answers: PracticeAnswer[], logs: StudyLog[] = []): UserTopicMastery[] {
  return TOPICS.map((t) => masteryFor(t.id, answers, logs));
}
