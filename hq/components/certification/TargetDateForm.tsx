"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input, Label } from "@/components/ui/input";
import { setTargetExamDateAction } from "@/app/actions";

export function TargetDateForm({ slug, certificationId, current }: { slug: string; certificationId: string; current: string | null }) {
  const router = useRouter();
  const [value, setValue] = React.useState(current ? current.slice(0, 10) : "");
  const [pending, start] = React.useTransition();
  const today = new Date().toISOString().slice(0, 10);

  const submit = (date: string | null) =>
    start(async () => {
      await setTargetExamDateAction(slug, certificationId, date ? new Date(`${date}T09:00:00.000Z`).toISOString() : null);
      router.refresh();
    });

  return (
    <form
      id="target"
      className="flex flex-wrap items-end gap-2"
      onSubmit={(e) => {
        e.preventDefault();
        submit(value || null);
      }}
    >
      <div className="space-y-1.5">
        <Label htmlFor="target-date">Target exam date (optional)</Label>
        <Input id="target-date" type="date" min={today} value={value} onChange={(e) => setValue(e.target.value)} className="w-44" />
      </div>
      <Button type="submit" size="default" disabled={pending}>
        {current ? "Update" : "Set date"}
      </Button>
      {current && (
        <Button type="button" variant="ghost" disabled={pending} onClick={() => submit(null)}>
          Clear
        </Button>
      )}
    </form>
  );
}
