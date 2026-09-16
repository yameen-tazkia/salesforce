"use client";

import * as React from "react";
import { Timer } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogTitle } from "@/components/ui/dialog";
import { startMockExamAction } from "@/app/actions";

export function StartMockButton({ slug }: { slug: string }) {
  const [open, setOpen] = React.useState(false);
  const [pending, start] = React.useTransition();
  return (
    <>
      <Button onClick={() => setOpen(true)}>
        <Timer /> Start mock exam
      </Button>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogTitle>Start a timed simulation?</DialogTitle>
          <DialogDescription>The timer starts immediately and keeps running if you leave the page. Answers are saved as you go; you can flag questions and move freely before submitting.</DialogDescription>
          <DialogFooter>
            <Button variant="outline" onClick={() => setOpen(false)}>
              Not now
            </Button>
            <Button disabled={pending} onClick={() => start(() => startMockExamAction(slug))}>
              {pending ? "Building exam…" : "Begin"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
