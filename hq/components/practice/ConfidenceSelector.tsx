"use client";

import type { Confidence } from "@/modules/core/types";
import { CONFIDENCE_LABELS } from "@/modules/engine/confidence";
import { cn } from "@/lib/utils";

export function ConfidenceSelector({ value, onChange, disabled, compact }: { value: Confidence | null; onChange: (c: Confidence) => void; disabled?: boolean; compact?: boolean }) {
  return (
    <div>
      {!compact && <p className="text-sm font-medium">How confident were you?</p>}
      <div className={cn("grid grid-cols-5 gap-1.5", !compact && "mt-2")} role="radiogroup" aria-label="Confidence">
        {([1, 2, 3, 4, 5] as Confidence[]).map((c) => (
          <button
            key={c}
            type="button"
            role="radio"
            aria-checked={value === c}
            disabled={disabled}
            onClick={() => onChange(c)}
            className={cn(
              "flex flex-col items-center rounded-md border px-2 py-2 text-xs transition-colors disabled:opacity-60",
              value === c ? "border-primary bg-primary-soft text-primary" : "border-border bg-card hover:border-border-strong",
            )}
          >
            <span className="hq-numeral text-base font-semibold">{c}</span>
            <span className="text-2xs text-muted-foreground">{CONFIDENCE_LABELS[c]}</span>
          </button>
        ))}
      </div>
    </div>
  );
}
