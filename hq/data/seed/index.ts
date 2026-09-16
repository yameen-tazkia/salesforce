import { CERTIFICATIONS, EXAM_DOMAINS, EXAM_OBJECTIVES, EXAM_VERSIONS, TOPICS } from "./blueprint";
import { PRACTICE_QUESTIONS } from "./questions";
import { FLASHCARDS } from "./flashcards";
import { RESOURCES } from "./resources";
import { KNOWLEDGE_ITEMS, RELEASE_UPDATES } from "./knowledge";

/** Full content seed. Loaded into the local store on boot and into Supabase by scripts/seed-supabase.ts. */
export const CONTENT_SEED = {
  certifications: CERTIFICATIONS,
  exam_versions: EXAM_VERSIONS,
  exam_domains: EXAM_DOMAINS,
  exam_objectives: EXAM_OBJECTIVES,
  topics: TOPICS,
  resources: RESOURCES,
  knowledge_items: KNOWLEDGE_ITEMS,
  release_updates: RELEASE_UPDATES,
  practice_questions: PRACTICE_QUESTIONS,
  flashcards: FLASHCARDS,
} as const;

export { CERT_ASC, EV_ASC_S25 } from "./ids";
