"use client";

import * as React from "react";
import { Play } from "lucide-react";
import { Button, type ButtonProps } from "@/components/ui/button";
import { startPracticeAction } from "@/app/actions";

export function StartPracticeButton({
  slug,
  options,
  label,
  variant,
  size,
}: {
  slug: string;
  options: { mode?: "adaptive" | "baseline" | "review" | "topic" | "domain"; topicId?: string | null; domainId?: string | null; count?: number };
  label: string;
  variant?: ButtonProps["variant"];
  size?: ButtonProps["size"];
}) {
  const [pending, start] = React.useTransition();
  return (
    <Button variant={variant} size={size} disabled={pending} onClick={() =>
        start(async () => {
          await startPracticeAction(slug, options);
        })
      }>
      <Play /> {pending ? "Preparing…" : label}
    </Button>
  );
}
