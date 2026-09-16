import type {
  Flashcard,
  LearningMode,
  PracticeAnswer,
  PracticeQuestion,
  Resource,
  SessionType,
  StudySessionItem,
  Topic,
  UserTopicMastery,
} from "@/modules/core/types";
import { uid } from "@/lib/utils";
import type { PhaseResult } from "./phase";
import type { TopicRecommendation } from "./recommendation";
import { selectQuestions } from "./adaptive-selector";

/**
 * Dynamic study session builder. Turns a duration + mode + the current
 * recommendations into an ordered list of session items. Sessions are
 * generated from weaknesses, never from a fixed curriculum.
 */

export const SESSION_TIMING = {
  minutesPerQuestion: 2,
  minutesPerFlashcard: 0.5,
  learnMinMinutes: 5,
  learnMaxMinutes: 10,
  reviewMinutesPerItem: 1.5,
  maxFocusTopics: 3,
} as const;

export const SESSION_PRESETS: { type: SessionType; label: string; minutes: number; description: string }[] = [
  { type: "quick", label: "Quick", minutes: 15, description: "A focused burst on your top weakness." },
  { type: "standard", label: "Standard", minutes: 30, description: "Learn, practise and review the top two topics." },
  { type: "deep", label: "Deep", minutes: 60, description: "Broad, mixed practice across your weakest areas." },
];

export function sessionTypeFor(minutes: number): SessionType {
  const preset = SESSION_PRESETS.find((p) => p.minutes === minutes);
  return preset?.type ?? "custom";
}

export interface SessionBuildInput {
  durationMinutes: number;
  mode: LearningMode;
  phase: PhaseResult;
  recommendations: TopicRecommendation[]; // sorted, top first
  topics: Topic[];
  questions: PracticeQuestion[];
  flashcards: Flashcard[];
  flashcardDueIds: Set<string>;
  resources: Resource[];
  mastery: UserTopicMastery[];
  answers: PracticeAnswer[];
  /** Optional forced focus topic (e.g. from a topic page). */
  focusTopicId?: string | null;
  now?: Date;
  seed?: number;
}

export interface SessionPlan {
  items: StudySessionItem[];
  topicIds: string[];
  totalMinutes: number;
}

function item(partial: Omit<StudySessionItem, "id" | "status">): StudySessionItem {
  return { id: uid("si"), status: "pending", ...partial };
}

function mixFor(mode: LearningMode, phase: PhaseResult): PhaseResult["mix"] {
  switch (mode) {
    case "learn":
      return { learn: 0.6, practice: 0.2, review: 0, flashcards: 0.2 };
    case "practice":
      return { learn: 0, practice: 0.85, review: 0.15, flashcards: 0 };
    case "review":
      return { learn: 0, practice: 0.2, review: 0.5, flashcards: 0.3 };
    case "flashcards":
      return { learn: 0, practice: 0, review: 0, flashcards: 1 };
    case "mixed":
    default:
      return phase.mix;
  }
}

export function buildSession(input: SessionBuildInput): SessionPlan {
  const T = SESSION_TIMING;
  const total = Math.max(5, Math.round(input.durationMinutes));
  const mix = mixFor(input.mode, input.phase);
  const topicById = new Map(input.topics.map((t) => [t.id, t]));

  // Focus topics: forced topic first, then top recommendations.
  const focus: TopicRecommendation[] = [];
  if (input.focusTopicId) {
    const forced = input.recommendations.find((r) => r.topicId === input.focusTopicId);
    if (forced) focus.push(forced);
  }
  for (const r of input.recommendations) {
    if (focus.length >= (total >= 45 ? T.maxFocusTopics : total >= 25 ? 2 : 1)) break;
    if (!focus.some((f) => f.topicId === r.topicId)) focus.push(r);
  }
  const focusIds = focus.map((f) => f.topicId);

  const items: StudySessionItem[] = [];
  let budget = total;

  // 1. Learn — one learn item per focus topic that needs it.
  const learnBudget = Math.round(total * mix.learn);
  if (learnBudget >= T.learnMinMinutes) {
    const learnTopics = focus.filter((f) => f.recommendedActivity === "learn" || f.recommendedActivity === "learn_then_practice" || input.mode === "learn");
    const per = Math.min(T.learnMaxMinutes, Math.max(T.learnMinMinutes, Math.floor(learnBudget / Math.max(1, learnTopics.length))));
    for (const f of learnTopics) {
      if (budget - per < T.minutesPerQuestion * 2) break;
      const topic = topicById.get(f.topicId);
      const res = input.resources.filter((r) => r.topicId === f.topicId || (r.domainId === f.domainId && !r.topicId && !r.trackable)).slice(0, 3);
      items.push(
        item({
          kind: "learn",
          title: `${f.topicName} — overview`,
          detail: topic?.description ?? "",
          topicId: f.topicId,
          domainId: f.domainId,
          durationMinutes: per,
          payload: { resourceIds: res.map((r) => r.id), keywords: topic?.keywords ?? [] },
        }),
      );
      budget -= per;
    }
  }

  // 2. Practice — adaptive questions from focus topics (fall back to all).
  const practiceBudget = Math.round(total * mix.practice);
  const questionCount = Math.floor(practiceBudget / T.minutesPerQuestion);
  if (questionCount > 0) {
    let selected = selectQuestions({
      questions: input.questions,
      recommendations: input.recommendations,
      mastery: input.mastery,
      answers: input.answers,
      count: questionCount,
      topicIds: focusIds,
      now: input.now,
      seed: input.seed,
    });
    if (selected.length < questionCount) {
      const more = selectQuestions({
        questions: input.questions,
        recommendations: input.recommendations,
        mastery: input.mastery,
        answers: input.answers,
        count: questionCount - selected.length,
        excludeQuestionIds: selected.map((s) => s.question.id),
        now: input.now,
        seed: input.seed,
      });
      selected = [...selected, ...more];
    }
    if (selected.length > 0) {
      const minutes = Math.min(budget, selected.length * T.minutesPerQuestion);
      const names = focus.map((f) => f.topicName).slice(0, 2).join(" & ");
      items.push(
        item({
          kind: "practice",
          title: `${selected.length} scenario question${selected.length === 1 ? "" : "s"}`,
          detail: names ? `Adaptive practice on ${names}` : "Adaptive practice",
          topicId: focus[0]?.topicId ?? null,
          domainId: focus[0]?.domainId ?? null,
          durationMinutes: minutes,
          payload: { questionIds: selected.map((s) => s.question.id) },
        }),
      );
      budget -= minutes;
    }
  }

  // 3. Review — recent incorrect answers (any topic, focus first).
  const reviewBudget = Math.round(total * mix.review);
  const reviewCount = Math.floor(reviewBudget / T.reviewMinutesPerItem);
  if (reviewCount > 0) {
    const latest = new Map<string, PracticeAnswer>();
    for (const a of input.answers) {
      const p = latest.get(a.questionId);
      if (!p || p.answeredAt < a.answeredAt) latest.set(a.questionId, a);
    }
    const incorrect = [...latest.values()]
      .filter((a) => !a.isCorrect)
      .sort((a, b) => (focusIds.includes(a.topicId) ? -1 : 0) - (focusIds.includes(b.topicId) ? -1 : 0) || b.answeredAt.localeCompare(a.answeredAt))
      .slice(0, reviewCount);
    if (incorrect.length > 0) {
      const minutes = Math.min(budget, Math.max(3, Math.round(incorrect.length * T.reviewMinutesPerItem)));
      items.push(
        item({
          kind: "review",
          title: `Review ${incorrect.length} incorrect answer${incorrect.length === 1 ? "" : "s"}`,
          detail: "Re-read the explanations and consultant insight for questions you missed",
          topicId: null,
          domainId: null,
          durationMinutes: minutes,
          payload: { questionIds: incorrect.map((a) => a.questionId) },
        }),
      );
      budget -= minutes;
    }
  }

  // 4. Flashcards — due cards first, focus topics first, then fill.
  const flashBudget = Math.max(0, Math.round(total * mix.flashcards), budget);
  const cardCount = Math.floor(flashBudget / T.minutesPerFlashcard);
  if (cardCount > 0 && input.flashcards.length > 0) {
    const ranked = [...input.flashcards].sort((a, b) => {
      const da = input.flashcardDueIds.has(a.id) ? 0 : 1;
      const db = input.flashcardDueIds.has(b.id) ? 0 : 1;
      if (da !== db) return da - db;
      const fa = focusIds.indexOf(a.topicId);
      const fb = focusIds.indexOf(b.topicId);
      return (fa === -1 ? 99 : fa) - (fb === -1 ? 99 : fb);
    });
    const cards = ranked.slice(0, Math.min(cardCount, input.mode === "flashcards" ? 40 : 12));
    if (cards.length > 0) {
      const minutes = Math.max(2, Math.min(budget > 0 ? budget : Math.round(total * mix.flashcards), Math.round(cards.length * T.minutesPerFlashcard)));
      items.push(
        item({
          kind: "flashcards",
          title: `${cards.length} flashcard${cards.length === 1 ? "" : "s"}`,
          detail: input.flashcardDueIds.size > 0 ? "Due cards first, then your focus topics" : "Your focus topics",
          topicId: focus[0]?.topicId ?? null,
          domainId: focus[0]?.domainId ?? null,
          durationMinutes: minutes,
          payload: { flashcardIds: cards.map((c) => c.id) },
        }),
      );
      budget -= minutes;
    }
  }

  // Order: learn → practice → review → flashcards (already in that order).
  return {
    items,
    topicIds: focusIds,
    totalMinutes: items.reduce((s, i) => s + i.durationMinutes, 0),
  };
}
