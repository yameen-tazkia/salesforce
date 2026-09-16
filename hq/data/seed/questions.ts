import type { PracticeQuestion } from "@/modules/core/types";
import { QUESTIONS_1 } from "./questions-1";
import { QUESTIONS_2 } from "./questions-2";
import { QUESTIONS_3 } from "./questions-3";

export const PRACTICE_QUESTIONS: PracticeQuestion[] = [...QUESTIONS_1, ...QUESTIONS_2, ...QUESTIONS_3];

const ids = new Set<string>();
for (const qq of PRACTICE_QUESTIONS) {
  if (ids.has(qq.id)) throw new Error(`Duplicate question id ${qq.id}`);
  ids.add(qq.id);
}
