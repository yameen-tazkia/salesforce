"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { BookOpen, Check, CheckCircle2, Layers, ListChecks, Play, RotateCcw, SkipForward } from "lucide-react";
import type { Flashcard, PracticeQuestion, Resource, StudySession, Topic } from "@/modules/core/types";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { completeSessionAction, sessionItemAction, startPracticeForSessionAction } from "@/app/actions";
import { FlashcardDeck } from "./FlashcardDeck";

const KIND_ICON = { learn: BookOpen, practice: ListChecks, review: RotateCcw, flashcards: Layers, resource: BookOpen } as const;

export function SessionRunner({
  slug,
  session,
  topics,
  resources,
  questions,
  flashcards,
  dueIds,
}: {
  slug: string;
  session: StudySession;
  topics: Topic[];
  resources: Resource[];
  questions: PracticeQuestion[];
  flashcards: Flashcard[];
  dueIds: string[];
}) {
  const router = useRouter();
  const [pending, start] = React.useTransition();
  const [openItem, setOpenItem] = React.useState<string | null>(session.items.find((i) => i.status !== "done" && i.status !== "skipped")?.id ?? null);
  const done = session.items.filter((i) => i.status === "done").length;
  const complete = Boolean(session.completedAt);

  const mark = (itemId: string, status: "done" | "skipped") =>
    start(async () => {
      await sessionItemAction(slug, session.id, itemId, status);
      const next = session.items.find((i) => i.id !== itemId && i.status !== "done" && i.status !== "skipped");
      setOpenItem(next?.id ?? null);
      router.refresh();
    });

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <p className="text-sm text-muted-foreground">
          <span className="hq-numeral font-semibold text-foreground">{done}</span> of {session.items.length} items complete
        </p>
        {!complete && (
          <Button variant="outline" size="sm" disabled={pending} onClick={() => start(() => completeSessionAction(slug, session.id))}>
            <CheckCircle2 /> Finish session
          </Button>
        )}
      </div>

      <ol className="space-y-2">
        {session.items.map((item, idx) => {
          const Icon = KIND_ICON[item.kind];
          const isOpen = openItem === item.id && !complete;
          const finished = item.status === "done" || item.status === "skipped";
          const topic = topics.find((t) => t.id === item.topicId);
          return (
            <li key={item.id}>
              <Card className={cn("overflow-hidden", isOpen && "border-primary/50 shadow-raised")}>
                <button
                  type="button"
                  className="flex w-full items-center gap-3 px-4 py-3 text-left"
                  onClick={() => setOpenItem(isOpen ? null : item.id)}
                  aria-expanded={isOpen}
                >
                  <span
                    className={cn(
                      "flex h-7 w-7 shrink-0 items-center justify-center rounded-full border text-2xs font-bold",
                      item.status === "done" ? "border-success bg-success text-success-foreground" : item.status === "skipped" ? "border-border text-muted-foreground" : "border-border-strong",
                    )}
                  >
                    {item.status === "done" ? <Check className="h-3.5 w-3.5" /> : idx + 1}
                  </span>
                  <Icon className="h-4 w-4 shrink-0 text-muted-foreground" />
                  <span className="min-w-0 flex-1">
                    <span className={cn("block truncate text-sm font-medium", finished && "text-muted-foreground line-through")}>{item.title}</span>
                    <span className="block truncate text-xs text-muted-foreground">{item.detail}</span>
                  </span>
                  <Badge variant="neutral" className="hq-numeral">
                    {item.durationMinutes} min
                  </Badge>
                </button>
                {isOpen && (
                  <div className="border-t border-border bg-muted/30 px-4 py-4">
                    {item.kind === "learn" && (
                      <div className="space-y-3">
                        {topic && <p className="text-sm">{topic.description}</p>}
                        {topic && topic.keywords.length > 0 && (
                          <p className="text-xs text-muted-foreground">Key terms: {topic.keywords.join(", ")}</p>
                        )}
                        <ResourceLinks ids={(item.payload.resourceIds as string[]) ?? []} resources={resources} />
                        {topic && (
                          <Button asChild variant="outline" size="sm">
                            <Link href={`/certifications/${slug}/topics/${topic.id}`}>Open topic page</Link>
                          </Button>
                        )}
                      </div>
                    )}
                    {item.kind === "practice" && (
                      <div className="space-y-3">
                        <p className="text-sm text-muted-foreground">{(item.payload.questionIds as string[]).length} adaptive questions selected for this session.</p>
                        <Button
                          disabled={pending}
                          onClick={() => start(() => startPracticeForSessionAction(slug, session.id, item.id, item.payload.questionIds as string[]))}
                        >
                          <Play /> {item.status === "active" ? "Resume questions" : "Start questions"}
                        </Button>
                      </div>
                    )}
                    {item.kind === "review" && (
                      <div className="space-y-3">
                        <ul className="space-y-2">
                          {((item.payload.questionIds as string[]) ?? []).map((qid) => {
                            const q = questions.find((x) => x.id === qid);
                            if (!q) return null;
                            return (
                              <li key={qid} className="rounded-md border border-border bg-card p-3">
                                <p className="text-xs text-muted-foreground">{topics.find((t) => t.id === q.topicId)?.name}</p>
                                <p className="mt-1 text-sm font-medium">{q.question}</p>
                                <p className="mt-2 text-sm">
                                  <span className="font-semibold">Answer {q.correctOptionIds.map((c) => c.toUpperCase()).join(", ")}.</span> {q.explanation}
                                </p>
                                <p className="mt-2 text-xs text-muted-foreground">
                                  <span className="font-semibold text-foreground">Exam clue:</span> {q.examClue}
                                </p>
                              </li>
                            );
                          })}
                        </ul>
                      </div>
                    )}
                    {item.kind === "flashcards" && (
                      <FlashcardDeck
                        slug={slug}
                        cards={((item.payload.flashcardIds as string[]) ?? []).map((id) => flashcards.find((f) => f.id === id)).filter((f): f is Flashcard => Boolean(f))}
                        dueIds={dueIds}
                        topics={topics}
                        compact
                        onFinished={() => mark(item.id, "done")}
                      />
                    )}
                    {item.kind !== "flashcards" && !finished && (
                      <div className="mt-4 flex gap-2">
                        <Button size="sm" disabled={pending} onClick={() => mark(item.id, "done")}>
                          <Check /> Mark done
                        </Button>
                        <Button size="sm" variant="ghost" disabled={pending} onClick={() => mark(item.id, "skipped")}>
                          <SkipForward /> Skip
                        </Button>
                      </div>
                    )}
                  </div>
                )}
              </Card>
            </li>
          );
        })}
      </ol>
    </div>
  );
}

function ResourceLinks({ ids, resources }: { ids: string[]; resources: Resource[] }) {
  const rows = ids.map((id) => resources.find((r) => r.id === id)).filter((r): r is Resource => Boolean(r));
  if (rows.length === 0) return null;
  return (
    <ul className="space-y-1.5">
      {rows.map((r) => (
        <li key={r.id} className="text-sm">
          {r.url ? (
            <a href={r.url} target="_blank" rel="noreferrer" className="font-medium text-primary hover:underline">
              {r.title}
            </a>
          ) : (
            <span className="font-medium">{r.title}</span>
          )}
          <span className="text-xs text-muted-foreground"> · {r.source}</span>
        </li>
      ))}
    </ul>
  );
}
