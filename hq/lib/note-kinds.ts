import type { NoteKind } from "@/modules/core/types";

export const NOTE_KINDS: { value: NoteKind; label: string }[] = [
  { value: "concept", label: "Concept" },
  { value: "exam_clue", label: "Exam clue" },
  { value: "consultant_insight", label: "Consultant insight" },
  { value: "question", label: "Question to resolve" },
  { value: "reminder", label: "Reminder" },
];
