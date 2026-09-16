import type { PracticeQuestion } from "@/modules/core/types";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

export function AnswerOption({
  id,
  text,
  selected,
  correct,
  revealed,
  multi,
  onSelect,
  disabled,
}: {
  id: string;
  text: string;
  selected: boolean;
  correct: boolean;
  revealed: boolean;
  multi: boolean;
  onSelect?: () => void;
  disabled?: boolean;
}) {
  const state = revealed ? (correct ? "correct" : selected ? "incorrect" : "neutral") : selected ? "selected" : "idle";
  return (
    <button
      type="button"
      role={multi ? "checkbox" : "radio"}
      aria-checked={selected}
      disabled={disabled}
      onClick={onSelect}
      className={cn(
        "flex w-full items-start gap-3 rounded-lg border px-4 py-3 text-left text-sm transition-colors disabled:cursor-default",
        state === "idle" && "border-border bg-card hover:border-border-strong",
        state === "selected" && "border-primary bg-primary-soft",
        state === "correct" && "border-success bg-success-soft",
        state === "incorrect" && "border-danger bg-danger-soft",
        state === "neutral" && "border-border bg-card opacity-70",
      )}
    >
      <span
        className={cn(
          "mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center border text-2xs font-bold uppercase",
          multi ? "rounded" : "rounded-full",
          state === "selected" && "border-primary bg-primary text-primary-foreground",
          state === "correct" && "border-success bg-success text-success-foreground",
          state === "incorrect" && "border-danger bg-danger text-danger-foreground",
          (state === "idle" || state === "neutral") && "border-border-strong text-muted-foreground",
        )}
      >
        {id}
      </span>
      <span className="leading-relaxed">{text}</span>
    </button>
  );
}

export function QuestionMeta({ question, domainName, topicName, index, total }: { question: PracticeQuestion; domainName: string; topicName: string; index: number; total: number }) {
  return (
    <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
      <span className="hq-numeral font-medium text-foreground">
        Question {index + 1} of {total}
      </span>
      <span aria-hidden>·</span>
      <span>{domainName}</span>
      <span aria-hidden>·</span>
      <span>{topicName}</span>
      <Badge variant={question.difficulty === "hard" ? "danger" : question.difficulty === "medium" ? "warning" : "success"} className="ml-auto">
        {question.difficulty}
      </Badge>
      {question.questionType === "multiple_select" && <Badge variant="outline">Choose {question.correctOptionIds.length}</Badge>}
    </div>
  );
}

export function Explanation({ question, selected }: { question: PracticeQuestion; selected: string[] }) {
  const wrongSelected = selected.filter((s) => !question.correctOptionIds.includes(s));
  const others = question.options.filter((o) => !question.correctOptionIds.includes(o.id));
  return (
    <div className="space-y-4 text-sm">
      <section>
        <h4 className="hq-eyebrow mb-1">Why</h4>
        <p className="leading-relaxed">{question.explanation}</p>
      </section>
      <section>
        <h4 className="hq-eyebrow mb-1">Why the other answers are less appropriate</h4>
        <ul className="space-y-1.5">
          {others.map((o) => (
            <li key={o.id} className={cn("flex gap-2 leading-relaxed", wrongSelected.includes(o.id) && "text-danger")}>
              <span className="font-semibold uppercase">{o.id}.</span>
              <span>{question.distractorExplanations[o.id]}</span>
            </li>
          ))}
        </ul>
      </section>
      <div className="grid gap-3 sm:grid-cols-2">
        <section className="rounded-md border border-border bg-muted/40 p-3">
          <h4 className="hq-eyebrow mb-1">Exam perspective</h4>
          <p className="leading-relaxed">{question.examClue}</p>
        </section>
        <section className="rounded-md border border-border bg-muted/40 p-3">
          <h4 className="hq-eyebrow mb-1">Consultant perspective</h4>
          <p className="leading-relaxed">{question.consultantInsight}</p>
        </section>
      </div>
      <section>
        <h4 className="hq-eyebrow mb-1">Sources</h4>
        <ul className="flex flex-wrap gap-x-4 gap-y-1 text-xs">
          {question.sourceRefs.map((s, i) => (
            <li key={i}>
              {s.url ? (
                <a href={s.url} target="_blank" rel="noreferrer" className="text-primary hover:underline">
                  {s.label}
                </a>
              ) : (
                <span>{s.label}</span>
              )}
              <span className="text-muted-foreground"> · {s.authority === "tier1_official" ? "Official" : s.authority === "tier2_trusted" ? "Trusted" : "Personal"}</span>
            </li>
          ))}
        </ul>
        <p className="mt-1 text-2xs text-muted-foreground">Original practice question written from the exam objectives. Not an official Salesforce exam question.</p>
      </section>
    </div>
  );
}
