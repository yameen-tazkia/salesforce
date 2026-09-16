"use client";

import * as React from "react";
import * as ProgressPrimitive from "@radix-ui/react-progress";
import { cn } from "@/lib/utils";

export type ProgressTone = "primary" | "success" | "warning" | "danger" | "neutral" | "auto";

export function toneForScore(score: number): Exclude<ProgressTone, "auto"> {
  if (score >= 75) return "success";
  if (score >= 55) return "primary";
  if (score >= 35) return "warning";
  return "danger";
}

const toneClass: Record<Exclude<ProgressTone, "auto">, string> = {
  primary: "bg-primary",
  success: "bg-success",
  warning: "bg-warning",
  danger: "bg-danger",
  neutral: "bg-muted-foreground/50",
};

const Progress = React.forwardRef<
  React.ElementRef<typeof ProgressPrimitive.Root>,
  React.ComponentPropsWithoutRef<typeof ProgressPrimitive.Root> & { tone?: ProgressTone; size?: "sm" | "md" }
>(({ className, value, tone = "auto", size = "md", ...props }, ref) => {
  const v = Math.max(0, Math.min(100, value ?? 0));
  const resolved = tone === "auto" ? toneForScore(v) : tone;
  return (
    <ProgressPrimitive.Root
      ref={ref}
      className={cn(
        "relative w-full overflow-hidden rounded-full bg-muted",
        size === "sm" ? "h-1.5" : "h-2",
        className,
      )}
      value={v}
      {...props}
    >
      <ProgressPrimitive.Indicator
        className={cn("h-full rounded-full transition-[width] duration-500 ease-out", toneClass[resolved])}
        style={{ width: `${v}%` }}
      />
    </ProgressPrimitive.Root>
  );
});
Progress.displayName = "Progress";

export { Progress };
