"use client";

import * as React from "react";
import { Clock, Play } from "lucide-react";
import type { LearningMode } from "@/modules/core/types";
import { SESSION_PRESETS } from "@/modules/engine/session-builder";
import { Button } from "@/components/ui/button";
import { Input, Label, Select } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import { createSessionAction } from "@/app/actions";

const MODES: { value: LearningMode; label: string; hint: string }[] = [
  { value: "mixed", label: "Mixed", hint: "Recommended — learn, practise, review, cards" },
  { value: "learn", label: "Learn", hint: "Overviews and resources first" },
  { value: "practice", label: "Practice", hint: "Scenario questions only" },
  { value: "review", label: "Review", hint: "Mistakes and flashcards" },
  { value: "flashcards", label: "Flashcards", hint: "Spaced review only" },
];

export function SessionStarter({
  slug,
  defaultMinutes,
  focusTopicId,
  focusTopicName,
  recommendedMode = "mixed",
  compact,
}: {
  slug: string;
  defaultMinutes: number;
  focusTopicId?: string | null;
  focusTopicName?: string | null;
  recommendedMode?: LearningMode;
  compact?: boolean;
}) {
  const preset = SESSION_PRESETS.find((p) => p.minutes === defaultMinutes);
  const [minutes, setMinutes] = React.useState<number>(defaultMinutes);
  const [custom, setCustom] = React.useState<string>(preset ? "" : String(defaultMinutes));
  const [mode, setMode] = React.useState<LearningMode>(recommendedMode);
  const [pending, start] = React.useTransition();
  const effective = custom ? Math.max(5, Math.min(180, Number(custom) || 0)) : minutes;

  return (
    <div className={cn("space-y-4", compact && "space-y-3")}>
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
        {SESSION_PRESETS.map((p) => {
          const active = !custom && minutes === p.minutes;
          return (
            <button
              key={p.type}
              type="button"
              onClick={() => {
                setMinutes(p.minutes);
                setCustom("");
              }}
              aria-pressed={active}
              className={cn(
                "rounded-lg border px-3 py-3 text-left transition-colors",
                active ? "border-primary bg-primary-soft" : "border-border bg-card hover:border-border-strong",
              )}
            >
              <p className="text-sm font-semibold">{p.label}</p>
              <p className="hq-numeral text-xs text-muted-foreground">{p.minutes} minutes</p>
              {!compact && <p className="mt-1 text-2xs text-muted-foreground">{p.description}</p>}
            </button>
          );
        })}
        <div className={cn("rounded-lg border px-3 py-3", custom ? "border-primary bg-primary-soft" : "border-border bg-card")}>
          <Label htmlFor="custom-minutes" className="text-sm font-semibold">
            Custom
          </Label>
          <div className="mt-1 flex items-center gap-1">
            <Input id="custom-minutes" type="number" min={5} max={180} placeholder="45" value={custom} onChange={(e) => setCustom(e.target.value)} className="h-8 w-20" />
            <span className="text-xs text-muted-foreground">min</span>
          </div>
        </div>
      </div>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
        <div className="space-y-1.5 sm:flex-1 sm:max-w-md">
          <Label htmlFor="mode">Learning mode</Label>
          <Select id="mode" value={mode} onChange={(e) => setMode(e.target.value as LearningMode)}>
            {MODES.map((m) => (
              <option key={m.value} value={m.value}>
                {m.label}{m.value === recommendedMode ? " (recommended)" : ""} · {m.hint}
              </option>
            ))}
          </Select>
        </div>
        {focusTopicName && (
          <p className="text-xs text-muted-foreground sm:pb-2">
            Focus: <span className="font-medium text-foreground">{focusTopicName}</span>
          </p>
        )}
        <Button
          size="lg"
          className="sm:ml-auto"
          disabled={pending || effective < 5}
          onClick={() => start(() => createSessionAction(slug, effective, mode, focusTopicId ?? null))}
        >
          {pending ? <Clock className="animate-spin" /> : <Play />}
          Start {effective}-minute session
        </Button>
      </div>
    </div>
  );
}
