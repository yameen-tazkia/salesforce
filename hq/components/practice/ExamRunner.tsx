"use client";

import * as React from "react";
import { AlertTriangle, ChevronLeft, ChevronRight, Flag } from "lucide-react";
import type { Confidence, ExamDomain, PracticeAnswer, PracticeAttempt, PracticeQuestion } from "@/modules/core/types";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogTitle } from "@/components/ui/dialog";
import { cn } from "@/lib/utils";
import { AnswerOption } from "./QuestionCard";
import { ConfidenceSelector } from "./ConfidenceSelector";
import { completeAttemptAction, mockAnswerAction, setAttemptIndexAction, toggleFlagAction } from "@/app/actions";

function fmt(seconds: number) {
  const m = Math.floor(seconds / 60);
  const s = Math.floor(seconds % 60);
  return `${m}:${String(s).padStart(2, "0")}`;
}

export function ExamTimer({ deadline, onExpire }: { deadline: number; onExpire: () => void }) {
  const [left, setLeft] = React.useState(Math.max(0, Math.round((deadline - Date.now()) / 1000)));
  React.useEffect(() => {
    const id = setInterval(() => {
      const l = Math.max(0, Math.round((deadline - Date.now()) / 1000));
      setLeft(l);
      if (l === 0) {
        clearInterval(id);
        onExpire();
      }
    }, 1000);
    return () => clearInterval(id);
  }, [deadline, onExpire]);
  const low = left < 10 * 60;
  return (
    <span className={cn("hq-numeral rounded-md border px-2.5 py-1 text-sm font-semibold", low ? "border-danger/40 bg-danger-soft text-danger" : "border-border bg-card")} aria-live="polite">
      {fmt(left)}
    </span>
  );
}

export function ExamRunner({ slug, attempt, questions, answers, domains }: { slug: string; attempt: PracticeAttempt; questions: PracticeQuestion[]; answers: PracticeAnswer[]; domains: ExamDomain[] }) {
  const ordered = attempt.questionIds.map((id) => questions.find((q) => q.id === id)).filter((q): q is PracticeQuestion => Boolean(q));
  const [index, setIndex] = React.useState(Math.min(attempt.currentIndex, ordered.length - 1));
  const [local, setLocal] = React.useState<Record<string, { selected: string[]; confidence: Confidence | null }>>(() =>
    Object.fromEntries(answers.filter((a) => a.attemptId === attempt.id).map((a) => [a.questionId, { selected: a.selectedOptionIds, confidence: a.confidence }])),
  );
  const [flags, setFlags] = React.useState<string[]>(attempt.flaggedQuestionIds);
  const [confirm, setConfirm] = React.useState(false);
  const [pending, start] = React.useTransition();
  const enteredAt = React.useRef(Date.now());
  const deadline = React.useMemo(() => new Date(attempt.startedAt).getTime() + (attempt.timeLimitMinutes ?? 105) * 60000, [attempt]);

  const submit = React.useCallback(() => start(() => completeAttemptAction(slug, attempt.id)), [slug, attempt.id]);

  const question = ordered[index];
  if (!question) return null;
  const multi = question.questionType === "multiple_select";
  const current = local[question.id] ?? { selected: [], confidence: null };
  const domain = domains.find((d) => d.id === question.domainId);
  const answeredCount = Object.values(local).filter((v) => v.selected.length > 0).length;

  const persist = (qid: string, selected: string[], confidence: Confidence | null) => {
    if (selected.length === 0) return;
    start(() => mockAnswerAction(slug, attempt.id, qid, selected, (Date.now() - enteredAt.current) / 1000, confidence));
  };

  const choose = (id: string) => {
    const selected = multi ? (current.selected.includes(id) ? current.selected.filter((x) => x !== id) : [...current.selected, id]) : [id];
    const next = { ...current, selected };
    setLocal((l) => ({ ...l, [question.id]: next }));
    persist(question.id, selected, next.confidence);
  };

  const rate = (c: Confidence) => {
    const next = { ...current, confidence: c };
    setLocal((l) => ({ ...l, [question.id]: next }));
    persist(question.id, next.selected, c);
  };

  const go = (i: number) => {
    const clamped = Math.max(0, Math.min(ordered.length - 1, i));
    setIndex(clamped);
    enteredAt.current = Date.now();
    start(() => setAttemptIndexAction(attempt.id, clamped));
  };

  const flag = () =>
    start(async () => {
      setFlags(await toggleFlagAction(attempt.id, question.id));
    });

  return (
    <div className="mx-auto max-w-5xl">
      <div className="sticky top-14 z-20 -mx-4 mb-4 flex items-center gap-3 border-b border-border bg-background/90 px-4 py-2 backdrop-blur sm:-mx-6 sm:px-6 lg:-mx-8 lg:px-8">
        <span className="hq-numeral text-sm font-semibold">
          {index + 1} / {ordered.length}
        </span>
        <span className="hq-numeral text-xs text-muted-foreground">{answeredCount} answered · {flags.length} flagged</span>
        <span className="ml-auto flex items-center gap-2">
          <ExamTimer deadline={deadline} onExpire={submit} />
          <Button size="sm" variant="default" onClick={() => setConfirm(true)} disabled={pending}>
            Submit
          </Button>
        </span>
      </div>

      <div className="grid gap-4 lg:grid-cols-[1fr_220px]">
        <Card className="p-5 sm:p-6">
          <div className="flex items-center justify-between text-xs text-muted-foreground">
            <span>{domain?.name}</span>
            <button type="button" onClick={flag} className={cn("inline-flex items-center gap-1 rounded-md px-2 py-1 hover:bg-accent", flags.includes(question.id) && "text-warning")} aria-pressed={flags.includes(question.id)}>
              <Flag className="h-3.5 w-3.5" /> {flags.includes(question.id) ? "Flagged" : "Flag"}
            </button>
          </div>
          <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{question.scenario}</p>
          <h2 className="mt-3 text-base font-semibold leading-snug">{question.question}</h2>
          {multi && <p className="mt-1 text-xs text-muted-foreground">Select {question.correctOptionIds.length} answers.</p>}
          <div className="mt-5 space-y-2">
            {question.options.map((o) => (
              <AnswerOption key={o.id} id={o.id} text={o.text} multi={multi} selected={current.selected.includes(o.id)} correct={false} revealed={false} onSelect={() => choose(o.id)} />
            ))}
          </div>
          <div className="mt-5 border-t border-border pt-4">
            <ConfidenceSelector value={current.confidence} onChange={rate} compact />
            <p className="mt-1.5 text-2xs text-muted-foreground">Confidence (optional) — used for calibration analysis after submission.</p>
          </div>
          <div className="mt-5 flex items-center justify-between">
            <Button variant="outline" onClick={() => go(index - 1)} disabled={index === 0}>
              <ChevronLeft /> Previous
            </Button>
            {index < ordered.length - 1 ? (
              <Button onClick={() => go(index + 1)}>
                Next <ChevronRight />
              </Button>
            ) : (
              <Button onClick={() => setConfirm(true)}>Review &amp; submit</Button>
            )}
          </div>
        </Card>

        <Card className="p-3 lg:sticky lg:top-28 lg:self-start">
          <p className="hq-eyebrow mb-2">Navigator</p>
          <div className="grid grid-cols-8 gap-1 lg:grid-cols-5">
            {ordered.map((q, i) => {
              const a = local[q.id]?.selected.length;
              const f = flags.includes(q.id);
              return (
                <button
                  key={q.id}
                  type="button"
                  onClick={() => go(i)}
                  aria-label={`Question ${i + 1}${a ? ", answered" : ""}${f ? ", flagged" : ""}`}
                  aria-current={i === index ? "true" : undefined}
                  className={cn(
                    "hq-numeral relative h-8 rounded border text-xs font-medium",
                    i === index ? "border-primary bg-primary text-primary-foreground" : a ? "border-border bg-muted text-foreground" : "border-border bg-card text-muted-foreground",
                  )}
                >
                  {i + 1}
                  {f && <span className="absolute right-0.5 top-0.5 h-1.5 w-1.5 rounded-full bg-warning" />}
                </button>
              );
            })}
          </div>
        </Card>
      </div>

      <Dialog open={confirm} onOpenChange={setConfirm}>
        <DialogContent>
          <DialogTitle>Submit practice simulation?</DialogTitle>
          <DialogDescription>
            {answeredCount} of {ordered.length} answered{flags.length ? `, ${flags.length} flagged` : ""}. Unanswered questions are scored as incorrect, as in the real exam.
          </DialogDescription>
          {answeredCount < ordered.length && (
            <p className="flex items-center gap-2 text-sm text-warning">
              <AlertTriangle className="h-4 w-4" /> You still have {ordered.length - answeredCount} unanswered question{ordered.length - answeredCount === 1 ? "" : "s"}.
            </p>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setConfirm(false)}>
              Keep working
            </Button>
            <Button onClick={submit} disabled={pending}>
              Submit
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
