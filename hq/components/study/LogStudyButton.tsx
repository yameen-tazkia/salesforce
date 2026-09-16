"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Clock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogTitle } from "@/components/ui/dialog";
import { Input, Label } from "@/components/ui/input";
import { logStudyAction } from "@/app/actions";

export function LogStudyButton({ slug, topicId, domainId }: { slug: string; topicId: string | null; domainId: string | null }) {
  const router = useRouter();
  const [open, setOpen] = React.useState(false);
  const [minutes, setMinutes] = React.useState("15");
  const [pending, start] = React.useTransition();
  return (
    <>
      <Button variant="outline" size="sm" onClick={() => setOpen(true)}>
        <Clock /> Log study time
      </Button>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-sm">
          <DialogTitle>Log study time</DialogTitle>
          <DialogDescription>Read a resource or your course material? Record it so mastery, recency and recommendations reflect it.</DialogDescription>
          <div className="space-y-1.5">
            <Label htmlFor="log-minutes">Minutes</Label>
            <Input id="log-minutes" type="number" min={1} max={240} value={minutes} onChange={(e) => setMinutes(e.target.value)} />
          </div>
          <DialogFooter>
            <Button
              disabled={pending || !Number(minutes)}
              onClick={() =>
                start(async () => {
                  await logStudyAction(slug, topicId, domainId, Number(minutes));
                  setOpen(false);
                  router.refresh();
                })
              }
            >
              Save
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
