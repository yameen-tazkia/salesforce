"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Select } from "@/components/ui/input";
import { setCertificationStatusAction } from "@/app/actions";

type Status = "not_started" | "in_progress" | "passed" | "paused";

export function CertificationStatusForm({ slug, certificationId, name, status }: { slug: string; certificationId: string; name: string; status: Status }) {
  const router = useRouter();
  const [value, setValue] = React.useState<Status>(status);
  const [pending, start] = React.useTransition();
  return (
    <div className="flex items-center justify-between gap-3 text-sm">
      <span>{name}</span>
      <Select
        value={value}
        disabled={pending}
        onChange={(e) => {
          const s = e.target.value as Status;
          setValue(s);
          start(async () => {
            await setCertificationStatusAction(slug, certificationId, s);
            router.refresh();
          });
        }}
        className="w-40"
        aria-label={`${name} status`}
      >
        <option value="not_started">Not started</option>
        <option value="in_progress">In progress</option>
        <option value="paused">Paused</option>
        <option value="passed">Passed</option>
      </Select>
    </div>
  );
}
