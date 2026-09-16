"use client";

import * as React from "react";
import Link from "next/link";
import { ArrowRight, CheckCircle2, XCircle } from "lucide-react";
import type { Confidence, ExamDomain, PracticeAnswer, PracticeAttempt, PracticeQuestion, Topic } from "@/modules/core/types";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { AnswerOption, Explanation, QuestionMeta } from "./QuestionCard";
import { ConfidenceSelector } from "./ConfidenceSelector";
import { SaveButton } from "@/components/knowledge/SaveButton";
import { answerAction, completeAttemptAction, confidenceAction } from "@/app/actions";

interface Props {
  slug: string;
  attempt: PracticeAttempt;
  questions: PracticeQuestion[];
  answers: PracticeAnswer[];
  domains: ExamDomain[];
  topics: Topic[];
  savedQuestionIds: string[];
  sessionId?: string | null;
  sessionItemId?: string | null;
}

export function PracticeRunner({ slug, attempt, questions, answers, domains, topics, savedQuestionIds, sessionId, sessionItemId }: Props) {
  const ordered = attempt.questionIds.map((id) => questions.find((q) => q.id === id)).filter((q): q is PracticeQuestion => Boolean(q));
  const answered = new Map(answers.filter((a) => a.attemptId === attempt.id).map((a) => [a.questionId, a]));
  const firstUnanswered = ordered.findIndex((q) => !answered.has(q.id));
  const [index, setIndex] = React.useState(firstUnanswered === -1 ? ordered.length - 1 : firstUnanswered);
  const [selected, setSelected] = React.useState<string[]>([]);
  const [result, setResult] = React.useState<{ answerId: string; isCorrect: boolean } | null>(null);
  const [confidence, setConfidence] = React.useState<Confidence | null>(null);
  const [pending, start] = React.useTransition();
  const startedAt = React.useRef(Date.now());

  const question = ordered[index];
  const existing = question ? answered.get(question.id) : undefined;
  const revealed = Boolean(result) || Boolean(existing);
  const shownSelection = existing ? existing.selectedOptionIds : selected;
  const total = ordered.length;
  const answeredCount = answered.size + (result && !existing ? 1 : 0);
  const correctCount = [...answered.values()].filter((a) => a.isCorrect).length + (result && !existing && result.isCorrect ? 1 : 0);

  React.useEffect(() => {
    setSelected([]);
    setResult(null);
    setConfidence(existing?.confidence ?? null);
    startedAt.current = Date.now();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [index]);

  if (!question) return null;

  const multi = question.questionType === "multiple_select";
  const domain = domains.find((d) => d.id === question.domainId);
  const topic = topics.find((t) => t.id === question.topicId);
  const canSubmit = multi ? selected.length === question.correctOptionIds.length : selected.length === 1;

  const toggle = (id: string) => {
    if (revealed) return;
    setSelected((s) => (multi ? (s.includes(id) ? s.filter((x) => x !== id) : [...s, id]) : [id]));
  };

  const submit = () =>
    start(async () => {
      const res = await answerAction(slug, attempt.id, question.id, selected, (Date.now() - startedAt.current) / 1000);
      setResult(res);
    });

  const rate = (c: Confidence) => {
    setConfidence(c);
    const id = result?.answerId ?? existing?.id;
    if (id) start(() => confidenceAction(slug, id, c));
  };

  const isLast = index >= total - 1;
  const next = () => {
    if (isLast) start(() => completeAttemptAction(slug, attempt.id, sessionId ?? null, sessionItemId ?? null));
    else setIndex((i) => i + 1);
  };

  return (
    <div className="mx-auto max-w-3xl space-y-4">
      <div className="flex items-center gap-3">
        <Progress value={(answeredCount / total) * 100} tone="primary" className="flex-1" size="sm" aria-label="Attempt progress" />
        <span className="hq-numeral text-xs text-muted-foreground">
          {correctCount}/{answeredCount} correct
        </span>
      </div>

      <Card className="p-5 sm:p-6">
        <QuestionMeta question={question} domainName={domain?.name ?? ""} topicName={topic?.name ?? ""} index={index} total={total} />
        <p className="mt-4 text-sm leading-relaxed text-muted-foreground">{question.scenario}</p>
        <h2 className="mt-3 text-base font-semibold leading-snug">{question.question}</h2>
        {multi && !revealed && <p className="mt-1 text-xs text-muted-foreground">Select {question.correctOptionIds.length} answers.</p>}

        <div className="mt-5 space-y-2">
          {question.options.map((o) => (
            <AnswerOption
              key={o.id}
              id={o.id}
              text={o.text}
              multi={multi}
              selected={shownSelection.includes(o.id)}
              correct={question.correctOptionIds.includes(o.id)}
              revealed={revealed}
              disabled={revealed || pending}
              onSelect={() => toggle(o.id)}
            />
          ))}
        </div>

        {!revealed ? (
          <div className="mt-5 flex items-center justify-between">
            <SaveButton itemType="question" itemId={question.id} saved={savedQuestionIds.includes(question.id)} />
            <Button onClick={submit} disabled={!canSubmit || pending}>
              Check answer
            </Button>
          </div>
        ) : (
          <div className="mt-6 space-y-5">
            <div className="flex items-center gap-2">
              {(result?.isCorrect ?? existing?.isCorrect) ? (
                <>
                  <CheckCircle2 className="h-5 w-5 text-success" />
                  <p className="text-sm font-semibold text-success">Correct</p>
                </>
              ) : (
                <>
                  <XCircle className="h-5 w-5 text-danger" />
                  <p className="text-sm font-semibold text-danger">
                    Incorrect — the answer is {question.correctOptionIds.map((c) => c.toUpperCase()).join(" and ")}
                  </p>
                </>
              )}
              <span className="ml-auto">
                <SaveButton itemType="question" itemId={question.id} saved={savedQuestionIds.includes(question.id)} />
              </span>
            </div>
            <Explanation question={question} selected={shownSelection} />
            <div className="rounded-lg border border-border bg-muted/40 p-4">
              <ConfidenceSelector value={confidence} onChange={rate} disabled={pending} />
              <p className="mt-2 text-2xs text-muted-foreground">Optional. Confidence is compared with accuracy to detect false confidence.</p>
            </div>
            <div className="flex items-center justify-between">
              <Link href={`/certifications/${slug}/topics/${question.topicId}`} className="text-xs text-muted-foreground hover:text-foreground">
                Open topic: {topic?.name}
              </Link>
              <Button onClick={next} disabled={pending}>
                {isLast ? "Finish" : "Next question"} <ArrowRight />
              </Button>
            </div>
          </div>
        )}
      </Card>
    </div>
  );
}
