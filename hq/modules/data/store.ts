import type {
  Certification,
  ExamVersion,
  ExamDomain,
  ExamObjective,
  Topic,
  Resource,
  KnowledgeItem,
  ReleaseUpdate,
  SourceSyncRun,
  PracticeQuestion,
  Flashcard,
  User,
  UserSettings,
  UserCertification,
  PracticeAttempt,
  PracticeAnswer,
  FlashcardState,
  FlashcardReview,
  StudySession,
  StudyRecommendation,
  StudyLog,
  UserTopicMastery,
  UserDomainMastery,
  ReadinessSnapshot,
  Note,
  SavedItem,
  ResourceProgress,
} from "@/modules/core/types";

/**
 * Collection registry. Keys are the Supabase table names; values are the row
 * types. The local JSON store and the Supabase store both implement the
 * generic `DataStore` contract over this registry, so repositories and
 * engines never know which backend is active.
 */
export interface Collections {
  certifications: Certification;
  exam_versions: ExamVersion;
  exam_domains: ExamDomain;
  exam_objectives: ExamObjective;
  topics: Topic;
  resources: Resource;
  knowledge_items: KnowledgeItem;
  release_updates: ReleaseUpdate;
  source_sync_runs: SourceSyncRun;
  practice_questions: PracticeQuestion;
  flashcards: Flashcard;
  users: User;
  user_settings: UserSettings;
  user_certifications: UserCertification;
  practice_attempts: PracticeAttempt;
  practice_answers: PracticeAnswer;
  flashcard_states: FlashcardState;
  flashcard_reviews: FlashcardReview;
  study_sessions: StudySession;
  study_recommendations: StudyRecommendation;
  study_logs: StudyLog;
  user_topic_mastery: UserTopicMastery;
  user_domain_mastery: UserDomainMastery;
  readiness_snapshots: ReadinessSnapshot;
  notes: Note;
  saved_items: SavedItem;
  resource_progress: ResourceProgress;
}

export type CollectionName = keyof Collections;

/** Content collections have no `userId` and are shared by every user. */
export const CONTENT_COLLECTIONS: CollectionName[] = [
  "certifications",
  "exam_versions",
  "exam_domains",
  "exam_objectives",
  "topics",
  "resources",
  "knowledge_items",
  "release_updates",
  "source_sync_runs",
  "practice_questions",
  "flashcards",
];

/**
 * Primary key per collection. Most rows use `id`; per-user state rows use a
 * composite key so upserts are idempotent.
 */
export const PRIMARY_KEYS: { [K in CollectionName]: (keyof Collections[K] & string)[] } = {
  certifications: ["id"],
  exam_versions: ["id"],
  exam_domains: ["id"],
  exam_objectives: ["id"],
  topics: ["id"],
  resources: ["id"],
  knowledge_items: ["id"],
  release_updates: ["id"],
  source_sync_runs: ["id"],
  practice_questions: ["id"],
  flashcards: ["id"],
  users: ["id"],
  user_settings: ["userId"],
  user_certifications: ["userId", "certificationId"],
  practice_attempts: ["id"],
  practice_answers: ["id"],
  flashcard_states: ["userId", "flashcardId"],
  flashcard_reviews: ["id"],
  study_sessions: ["id"],
  study_recommendations: ["id"],
  study_logs: ["id"],
  user_topic_mastery: ["userId", "topicId"],
  user_domain_mastery: ["userId", "examDomainId"],
  readiness_snapshots: ["id"],
  notes: ["id"],
  saved_items: ["id"],
  resource_progress: ["userId", "resourceId"],
};

/** Equality filter on top-level scalar fields. */
export type Filter<T> = Partial<{ [K in keyof T]: T[K] }>;

export interface ListOptions<T> {
  orderBy?: keyof T & string;
  direction?: "asc" | "desc";
  limit?: number;
}

export interface DataStore {
  readonly kind: "local" | "supabase";
  list<K extends CollectionName>(
    collection: K,
    filter?: Filter<Collections[K]>,
    options?: ListOptions<Collections[K]>,
  ): Promise<Collections[K][]>;
  get<K extends CollectionName>(collection: K, key: Filter<Collections[K]>): Promise<Collections[K] | null>;
  insert<K extends CollectionName>(collection: K, row: Collections[K]): Promise<Collections[K]>;
  upsert<K extends CollectionName>(collection: K, row: Collections[K]): Promise<Collections[K]>;
  update<K extends CollectionName>(
    collection: K,
    key: Filter<Collections[K]>,
    patch: Partial<Collections[K]>,
  ): Promise<Collections[K] | null>;
  remove<K extends CollectionName>(collection: K, key: Filter<Collections[K]>): Promise<void>;
  /** Replace the whole content of a content collection (seeding). */
  replaceAll<K extends CollectionName>(collection: K, rows: Collections[K][]): Promise<void>;
}

export function matchesFilter<T extends object>(row: T, filter?: Filter<T>): boolean {
  if (!filter) return true;
  for (const [k, v] of Object.entries(filter)) {
    if (v === undefined) continue;
    if ((row as Record<string, unknown>)[k] !== v) return false;
  }
  return true;
}

export function keyOf<K extends CollectionName>(collection: K, row: Collections[K]): Filter<Collections[K]> {
  const out: Record<string, unknown> = {};
  for (const k of PRIMARY_KEYS[collection]) out[k] = (row as unknown as Record<string, unknown>)[k];
  return out as Filter<Collections[K]>;
}

export function applyListOptions<T>(rows: T[], options?: ListOptions<T>): T[] {
  let out = rows;
  if (options?.orderBy) {
    const key = options.orderBy;
    const dir = options.direction === "desc" ? -1 : 1;
    out = [...out].sort((a, b) => {
      const av = (a as Record<string, unknown>)[key];
      const bv = (b as Record<string, unknown>)[key];
      if (av === bv) return 0;
      if (av === null || av === undefined) return 1;
      if (bv === null || bv === undefined) return -1;
      return (av < bv ? -1 : 1) * dir;
    });
  }
  if (options?.limit !== undefined) out = out.slice(0, options.limit);
  return out;
}
