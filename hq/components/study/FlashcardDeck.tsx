"use client";

import * as React from "react";
import { RotateCw } from "lucide-react";
import type { Flashcard, FlashcardRating, Topic } from "@/modules/core/types";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { reviewFlashcardAction } from "@/app/actions";

const RATINGS: { value: FlashcardRating; label: string; hint: string; className: string }[] = [
  { value: "again", label: "Again", hint: "10 min", className: "border-danger/40 text-danger hover:bg-danger-soft" },
  { value: "hard", label: "Hard", hint: "", className: "border-warning/40 text-warning hover:bg-warning-soft" },
  { value: "good", label: "Good", hint: "", className: "border-primary/40 text-primary hover:bg-primary-soft" },
  { value: "easy", label: "Easy", hint: "", className: "border-success/40 text-success hover:bg-success-soft" },
];

export function FlashcardDeck({
  slug,
  cards,
  dueIds,
  topics,
  compact,
  onFinished,
}: {
  slug: string;
  cards: Flashcard[];
  dueIds: string[];
  topics: Topic[];
  compact?: boolean;
  onFinished?: () => void;
}) {
  const [index, setIndex] = React.useState(0);
  const [flipped, setFlipped] = React.useState(false);
  const [reviewed, setReviewed] = React.useState(0);
  const [pending, start] = React.useTransition();
  const [lastInterval, setLastInterval] = React.useState<string | null>(null);
  const card = cards[index];
  const due = new Set(dueIds);

  React.useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      if (e.key === " ") {
        e.preventDefault();
        setFlipped((f) => !f);
      }
      if (flipped && ["1", "2", "3", "4"].includes(e.key)) rate(RATINGS[Number(e.key) - 1].value);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [flipped, index]);

  if (!card) {
    return (
      <div className="rounded-lg border border-dashed border-border-strong p-8 text-center">
        <p className="text-sm font-semibold">Deck complete</p>
        <p className="mt-1 text-sm text-muted-foreground">You reviewed {reviewed} card{reviewed === 1 ? "" : "s"}. Intervals have been rescheduled.</p>
        {onFinished && (
          <Button className="mt-4" onClick={onFinished}>
            Continue
          </Button>
        )}
      </div>
    );
  }

  function rate(rating: FlashcardRating) {
    if (!card) return;
    start(async () => {
      const res = await reviewFlashcardAction(slug, card.id, rating);
      setLastInterval(rating === "again" ? "again in 10 min" : `next in ${res.intervalDays} day${res.intervalDays === 1 ? "" : "s"}`);
      setReviewed((r) => r + 1);
      setFlipped(false);
      setIndex((i) => i + 1);
    });
  }

  const topic = topics.find((t) => t.id === card.topicId);

  return (
    <div className={cn("space-y-3", compact ? "" : "mx-auto max-w-2xl")}>
      <div className="flex items-center justify-between text-xs text-muted-foreground">
        <span className="hq-numeral">
          Card {index + 1} of {cards.length}
        </span>
        <span className="flex items-center gap-2">
          {due.has(card.id) && <Badge variant="warning">Due</Badge>}
          {lastInterval && <span>{lastInterval}</span>}
        </span>
      </div>

      <button
        type="button"
        onClick={() => setFlipped((f) => !f)}
        className={cn(
          "flex w-full flex-col rounded-xl border bg-card p-6 text-left shadow-card transition-shadow hover:shadow-raised focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
          compact ? "min-h-[160px]" : "min-h-[260px]",
          flipped ? "border-primary/40" : "border-border",
        )}
        aria-label={flipped ? "Show front" : "Reveal answer"}
      >
        <span className="hq-eyebrow">{flipped ? "Answer" : "Prompt"} · {topic?.name}</span>
        <span className={cn("mt-3 flex-1 text-base leading-relaxed", flipped ? "text-foreground" : "text-lg font-semibold tracking-tight")}>{flipped ? card.back : card.front}</span>
        <span className="mt-4 inline-flex items-center gap-1.5 text-xs text-muted-foreground">
          <RotateCw className="h-3.5 w-3.5" /> {flipped ? "Click to see the prompt" : "Click or press space to reveal"}
        </span>
      </button>

      {flipped ? (
        <div className="grid grid-cols-4 gap-2">
          {RATINGS.map((r, i) => (
            <Button key={r.value} variant="outline" disabled={pending} onClick={() => rate(r.value)} className={cn("flex-col gap-0 py-5", r.className)}>
              <span className="text-sm font-semibold">{r.label}</span>
              <span className="text-2xs opacity-70">{r.hint || `key ${i + 1}`}</span>
            </Button>
          ))}
        </div>
      ) : (
        <Button variant="secondary" className="w-full" onClick={() => setFlipped(true)}>
          Reveal answer
        </Button>
      )}
    </div>
  );
}
