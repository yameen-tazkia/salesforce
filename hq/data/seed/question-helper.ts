import type { Difficulty, PracticeQuestion, QuestionType, SourceRef } from "@/modules/core/types";
import { CERT_ASC, EV_ASC_S25 } from "./ids";
import { TOPIC_INDEX } from "./blueprint";

const SEEDED_AT = "2026-09-16T00:00:00.000Z";

export const HELP: SourceRef = { label: "Salesforce Help — Service Cloud", url: "https://help.salesforce.com/s/", authority: "tier1_official" };
export const HELP_AGENTFORCE: SourceRef = { label: "Salesforce Help — Agentforce", url: "https://help.salesforce.com/s/", authority: "tier1_official" };
export const TRAILHEAD: SourceRef = { label: "Trailhead", url: "https://trailhead.salesforce.com/", authority: "tier1_official" };
export const ARCHITECTS: SourceRef = { label: "Salesforce Architects", url: "https://architect.salesforce.com/", authority: "tier1_official" };

export function ref(label: string, url: string | null = null): SourceRef {
  return { label, url, authority: "tier1_official" };
}

export interface QDef {
  id: string;
  topicId: string;
  type?: QuestionType;
  difficulty: Difficulty;
  scenario: string;
  question: string;
  options: string[]; // a, b, c, d, (e)
  correct: string[]; // option letters
  explanation: string;
  distractors: Record<string, string>; // letter → why it is less appropriate
  examClue: string;
  consultantInsight: string;
  sources?: SourceRef[];
}

const LETTERS = ["a", "b", "c", "d", "e", "f"];

export function q(def: QDef): PracticeQuestion {
  const idx = TOPIC_INDEX[def.topicId];
  if (!idx) throw new Error(`Unknown topic ${def.topicId} in question ${def.id}`);
  const options = def.options.map((text, i) => ({ id: LETTERS[i], text }));
  for (const c of def.correct) if (!options.some((o) => o.id === c)) throw new Error(`Bad correct option ${c} in ${def.id}`);
  const type: QuestionType = def.type ?? (def.correct.length > 1 ? "multiple_select" : "multiple_choice");
  for (const o of options) {
    if (!def.correct.includes(o.id) && !def.distractors[o.id]) {
      throw new Error(`Missing distractor explanation for option ${o.id} in ${def.id}`);
    }
  }
  return {
    id: def.id,
    certificationId: CERT_ASC,
    examVersionId: EV_ASC_S25,
    domainId: idx.domainId,
    objectiveId: idx.objectiveId,
    topicId: def.topicId,
    questionType: type,
    difficulty: def.difficulty,
    scenario: def.scenario,
    question: def.question,
    options,
    correctOptionIds: def.correct,
    explanation: def.explanation,
    distractorExplanations: def.distractors,
    examClue: def.examClue,
    consultantInsight: def.consultantInsight,
    sourceRefs: def.sources ?? [HELP],
    generatedBy: "human",
    reviewStatus: "reviewed",
    createdAt: SEEDED_AT,
    updatedAt: SEEDED_AT,
  };
}
