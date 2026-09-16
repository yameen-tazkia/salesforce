/**
 * Core domain model for Salesforce Intelligence HQ.
 *
 * Content entities (certifications, blueprints, questions, flashcards,
 * resources, knowledge, release updates) are seeded and read-mostly.
 * User entities carry `userId` and are protected by row-level security
 * in Supabase mode.
 *
 * Every field name here maps 1:1 to a snake_case column in
 * supabase/migrations — keep them in sync (see docs/database-schema.md).
 */

export type ID = string;
export type ISODate = string;

// ---------------------------------------------------------------------------
// Certification framework
// ---------------------------------------------------------------------------

export type CertificationStatus = "active" | "coming_soon" | "archived";

export interface Certification {
  id: ID;
  name: string;
  shortName: string;
  slug: string;
  description: string;
  status: CertificationStatus;
  prerequisite: string | null;
  officialGuideUrl: string | null;
  displayOrder: number;
  createdAt: ISODate;
  updatedAt: ISODate;
}

export type ExamVersionStatus = "current" | "upcoming" | "retired";

export interface ExamVersion {
  id: ID;
  certificationId: ID;
  versionName: string; // e.g. "Summer '25"
  release: string; // Salesforce release the guide references
  effectiveDate: ISODate | null;
  retirementDate: ISODate | null;
  passingScore: number; // percent
  questionCount: number; // scored
  unscoredQuestionCount: number;
  timeLimitMinutes: number;
  status: ExamVersionStatus;
  sourceUrl: string | null;
  lastVerifiedAt: ISODate | null;
  notes: string | null;
}

export interface ExamDomain {
  id: ID;
  examVersionId: ID;
  name: string;
  slug: string;
  weight: number; // percent, all domains in a version sum to 100
  displayOrder: number;
  description: string;
}

export type ObjectiveSource = "official" | "derived";

export interface ExamObjective {
  id: ID;
  examDomainId: ID;
  examVersionId: ID;
  name: string;
  description: string;
  displayOrder: number;
  source: ObjectiveSource;
  sourceUrl: string | null;
  lastVerifiedAt: ISODate | null;
}

export interface Topic {
  id: ID;
  examObjectiveId: ID;
  examDomainId: ID;
  examVersionId: ID;
  name: string;
  slug: string;
  description: string;
  keywords: string[];
  displayOrder: number;
}

// ---------------------------------------------------------------------------
// Resources & knowledge (source-grounded)
// ---------------------------------------------------------------------------

export type Authority = "tier1_official" | "tier2_trusted" | "tier3_personal";

export type SourceType =
  | "salesforce_help"
  | "trailhead"
  | "salesforce_architects"
  | "release_notes"
  | "salesforce_blog"
  | "product_docs"
  | "course"
  | "video"
  | "article"
  | "personal"
  | "other";

export interface Resource {
  id: ID;
  title: string;
  description: string;
  source: string; // human label, e.g. "Salesforce Help"
  sourceType: SourceType;
  url: string | null;
  certificationId: ID | null;
  examVersionId: ID | null;
  domainId: ID | null;
  objectiveId: ID | null;
  topicId: ID | null;
  releaseVersion: string | null;
  publishedAt: ISODate | null;
  lastVerifiedAt: ISODate | null;
  authority: Authority;
  /** Course modules and other items whose completion the user tracks. */
  trackable: boolean;
  /** Group label for trackable items, e.g. "Focus on Force". */
  courseName: string | null;
  displayOrder: number;
}

export type Relevance = "high" | "medium" | "low" | "none";

export interface KnowledgeItem {
  id: ID;
  title: string;
  summary: string;
  topic: string;
  product: string;
  sourceUrl: string | null;
  sourceType: SourceType;
  authority: Authority;
  releaseVersion: string | null;
  publishedAt: ISODate | null;
  lastVerifiedAt: ISODate | null;
  examRelevance: Relevance;
  consultantRelevance: Relevance;
  contentHash: string | null;
  topicIds: ID[];
}

export interface ReleaseUpdate {
  id: ID;
  title: string;
  product: string;
  release: string;
  whatChanged: string;
  whyItMatters: string;
  whoIsAffected: string;
  examRelevance: Relevance;
  consultantRelevance: Relevance;
  businessRelevance: Relevance;
  actionRequired: string | null;
  sourceUrl: string | null;
  sourceType: SourceType;
  authority: Authority;
  publishedAt: ISODate | null;
  lastVerifiedAt: ISODate | null;
  topicIds: ID[];
}

export interface SourceSyncRun {
  id: ID;
  source: string;
  status: "pending" | "running" | "succeeded" | "failed";
  startedAt: ISODate;
  finishedAt: ISODate | null;
  itemsSeen: number;
  itemsChanged: number;
  error: string | null;
}

// ---------------------------------------------------------------------------
// Practice content
// ---------------------------------------------------------------------------

export type QuestionType = "multiple_choice" | "multiple_select";
export type Difficulty = "easy" | "medium" | "hard";
export type ReviewStatus = "draft" | "reviewed" | "approved" | "rejected";

export interface PracticeOption {
  id: string; // "a" | "b" | ...
  text: string;
}

export interface SourceRef {
  label: string;
  url: string | null;
  authority: Authority;
}

export interface PracticeQuestion {
  id: ID;
  certificationId: ID;
  examVersionId: ID;
  domainId: ID;
  objectiveId: ID;
  topicId: ID;
  questionType: QuestionType;
  difficulty: Difficulty;
  scenario: string;
  question: string;
  options: PracticeOption[];
  correctOptionIds: string[];
  explanation: string;
  distractorExplanations: Record<string, string>;
  examClue: string;
  consultantInsight: string;
  sourceRefs: SourceRef[];
  generatedBy: "human" | "ai";
  reviewStatus: ReviewStatus;
  createdAt: ISODate;
  updatedAt: ISODate;
}

export interface Flashcard {
  id: ID;
  certificationId: ID;
  examVersionId: ID;
  domainId: ID;
  objectiveId: ID;
  topicId: ID;
  front: string;
  back: string;
  difficulty: Difficulty;
  source: string;
  sourceUrl: string | null;
}

// ---------------------------------------------------------------------------
// Users & settings
// ---------------------------------------------------------------------------

export interface User {
  id: ID;
  email: string | null;
  name: string;
  createdAt: ISODate;
}

export type Theme = "system" | "light" | "dark";

export interface UserSettings {
  userId: ID;
  displayName: string;
  dailyStudyMinutes: number;
  preferredSessionMinutes: number;
  theme: Theme;
  updatedAt: ISODate;
}

export type UserCertificationStatus = "not_started" | "in_progress" | "passed" | "paused";

export interface UserCertification {
  userId: ID;
  certificationId: ID;
  examVersionId: ID;
  status: UserCertificationStatus;
  targetExamDate: ISODate | null;
  startedAt: ISODate | null;
  completedAt: ISODate | null;
  updatedAt: ISODate;
}

// ---------------------------------------------------------------------------
// Practice activity
// ---------------------------------------------------------------------------

export type AttemptMode = "practice" | "mock_exam" | "session";

export interface AttemptSummary {
  score: number; // percent correct (scored questions)
  correct: number;
  answered: number;
  total: number;
  durationSeconds: number;
  domainBreakdown: { domainId: ID; correct: number; total: number }[];
}

export interface PracticeAttempt {
  id: ID;
  userId: ID;
  certificationId: ID;
  examVersionId: ID;
  mode: AttemptMode;
  questionIds: ID[];
  currentIndex: number;
  flaggedQuestionIds: ID[];
  timeLimitMinutes: number | null;
  sessionId: ID | null;
  startedAt: ISODate;
  completedAt: ISODate | null;
  summary: AttemptSummary | null;
}

export type Confidence = 1 | 2 | 3 | 4 | 5;

export interface PracticeAnswer {
  id: ID;
  attemptId: ID;
  userId: ID;
  questionId: ID;
  topicId: ID;
  domainId: ID;
  difficulty: Difficulty;
  selectedOptionIds: string[];
  isCorrect: boolean;
  confidence: Confidence | null;
  timeSpentSeconds: number;
  answeredAt: ISODate;
}

// ---------------------------------------------------------------------------
// Flashcards & spaced review
// ---------------------------------------------------------------------------

export type FlashcardRating = "again" | "hard" | "good" | "easy";

export interface FlashcardState {
  userId: ID;
  flashcardId: ID;
  topicId: ID;
  intervalDays: number;
  easeFactor: number;
  repetitions: number;
  lapses: number;
  lastRating: FlashcardRating | null;
  lastReviewedAt: ISODate | null;
  nextReviewAt: ISODate;
}

export interface FlashcardReview {
  id: ID;
  userId: ID;
  flashcardId: ID;
  topicId: ID;
  rating: FlashcardRating;
  reviewedAt: ISODate;
  intervalDays: number;
  easeFactor: number;
  nextReviewAt: ISODate;
}

// ---------------------------------------------------------------------------
// Study plan, sessions and recommendations
// ---------------------------------------------------------------------------

export type LearningMode = "learn" | "practice" | "review" | "flashcards" | "mixed";
export type RecommendedActivity =
  | "learn"
  | "learn_then_practice"
  | "practice"
  | "review_incorrect"
  | "flashcards"
  | "mock_exam";

export type SessionType = "quick" | "standard" | "deep" | "custom";
export type SessionItemKind = "learn" | "practice" | "review" | "flashcards" | "resource";
export type SessionItemStatus = "pending" | "active" | "done" | "skipped";

export interface StudySessionItem {
  id: ID;
  kind: SessionItemKind;
  title: string;
  detail: string;
  topicId: ID | null;
  domainId: ID | null;
  durationMinutes: number;
  status: SessionItemStatus;
  /** Kind-specific payload: question ids, flashcard ids, resource ids. */
  payload: Record<string, unknown>;
}

export interface SessionPerformance {
  questionsAnswered: number;
  questionsCorrect: number;
  flashcardsReviewed: number;
  minutesLogged: number;
  itemsCompleted: number;
  itemsTotal: number;
}

export interface StudySession {
  id: ID;
  userId: ID;
  certificationId: ID;
  examVersionId: ID;
  durationMinutes: number;
  sessionType: SessionType;
  mode: LearningMode;
  topicIds: ID[];
  items: StudySessionItem[];
  startedAt: ISODate;
  completedAt: ISODate | null;
  performanceSummary: SessionPerformance | null;
}

export interface StudyRecommendation {
  id: ID;
  userId: ID;
  certificationId: ID;
  examVersionId: ID;
  topicId: ID;
  domainId: ID;
  priorityScore: number;
  reason: string;
  reasons: string[];
  recommendedDuration: number;
  recommendedActivity: RecommendedActivity;
  generatedAt: ISODate;
  completedAt: ISODate | null;
}

export type StudyLogKind = "learn" | "practice" | "review" | "flashcards" | "resource" | "mock_exam";

/** Time-on-topic log. Feeds last_studied_at and study_time_minutes. */
export interface StudyLog {
  id: ID;
  userId: ID;
  certificationId: ID;
  topicId: ID | null;
  domainId: ID | null;
  kind: StudyLogKind;
  minutes: number;
  sessionId: ID | null;
  at: ISODate;
}

// ---------------------------------------------------------------------------
// Mastery (persisted outputs of the mastery engine)
// ---------------------------------------------------------------------------

export interface DifficultyPerformance {
  easy: { attempted: number; correct: number };
  medium: { attempted: number; correct: number };
  hard: { attempted: number; correct: number };
}

export interface UserTopicMastery {
  userId: ID;
  topicId: ID;
  domainId: ID;
  examVersionId: ID;
  masteryScore: number; // 0-100
  accuracy: number | null; // 0-100, null when unattempted
  confidence: number | null; // 1-5 average
  questionsAttempted: number;
  questionsCorrect: number;
  questionsIncorrect: number;
  recentAccuracy: number | null; // last N answers
  lastPracticedAt: ISODate | null;
  lastStudiedAt: ISODate | null;
  studyTimeMinutes: number;
  difficultyPerformance: DifficultyPerformance;
  streak: number; // consecutive correct
  reviewDueAt: ISODate | null;
  updatedAt: ISODate;
}

export interface UserDomainMastery {
  userId: ID;
  examDomainId: ID;
  examVersionId: ID;
  masteryScore: number;
  accuracy: number | null;
  confidence: number | null;
  questionsAttempted: number;
  questionsCorrect: number;
  questionsIncorrect: number;
  topicsCovered: number;
  topicsTotal: number;
  lastPracticedAt: ISODate | null;
  updatedAt: ISODate;
}

export interface ReadinessSnapshot {
  id: ID;
  userId: ID;
  certificationId: ID;
  examVersionId: ID;
  readinessScore: number;
  accuracy: number | null;
  questionsAnswered: number;
  at: ISODate;
}

// ---------------------------------------------------------------------------
// Personal
// ---------------------------------------------------------------------------

export type NoteKind = "concept" | "exam_clue" | "consultant_insight" | "question" | "reminder";

export interface NoteLinks {
  certificationId?: ID;
  domainId?: ID;
  objectiveId?: ID;
  topicId?: ID;
  resourceId?: ID;
  questionId?: ID;
  releaseUpdateId?: ID;
}

export interface Note {
  id: ID;
  userId: ID;
  title: string;
  body: string;
  kind: NoteKind;
  links: NoteLinks;
  createdAt: ISODate;
  updatedAt: ISODate;
}

export type SavedItemType = "question" | "resource" | "flashcard" | "topic" | "knowledge_item" | "release_update";

export interface SavedItem {
  id: ID;
  userId: ID;
  itemType: SavedItemType;
  itemId: ID;
  createdAt: ISODate;
}

export type ResourceProgressStatus = "not_started" | "in_progress" | "complete";

export interface ResourceProgress {
  userId: ID;
  resourceId: ID;
  status: ResourceProgressStatus;
  notes: string;
  completedAt: ISODate | null;
  updatedAt: ISODate;
}
