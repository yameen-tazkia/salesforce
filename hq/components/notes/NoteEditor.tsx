"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Plus, Trash2 } from "lucide-react";
import type { Note, NoteKind, NoteLinks } from "@/modules/core/types";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogFooter, DialogTitle } from "@/components/ui/dialog";
import { Input, Label, Select, Textarea } from "@/components/ui/input";
import { deleteNoteAction, saveNoteAction } from "@/app/actions";
import { NOTE_KINDS } from "@/lib/note-kinds";


export function NoteEditor({ note, links, trigger, contextLabel }: { note?: Note; links?: NoteLinks; trigger?: React.ReactNode; contextLabel?: string }) {
  const router = useRouter();
  const [open, setOpen] = React.useState(false);
  const [title, setTitle] = React.useState(note?.title ?? "");
  const [body, setBody] = React.useState(note?.body ?? "");
  const [kind, setKind] = React.useState<NoteKind>(note?.kind ?? "concept");
  const [pending, start] = React.useTransition();

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    start(async () => {
      await saveNoteAction({ id: note?.id, title, body, kind, links: { ...(note?.links ?? {}), ...(links ?? {}) } });
      setOpen(false);
      if (!note) {
        setTitle("");
        setBody("");
      }
      router.refresh();
    });
  };

  const remove = () =>
    start(async () => {
      if (note) await deleteNoteAction(note.id);
      setOpen(false);
      router.refresh();
    });

  return (
    <>
      <span onClick={() => setOpen(true)} className="inline-flex">
        {trigger ?? (
          <Button variant="outline" size="sm">
            <Plus /> {note ? "Edit note" : "Add note"}
          </Button>
        )}
      </span>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogTitle>{note ? "Edit note" : "New note"}</DialogTitle>
          {contextLabel && <p className="text-xs text-muted-foreground">Linked to {contextLabel}</p>}
          <form onSubmit={submit} className="space-y-3">
            <div className="space-y-1.5">
              <Label htmlFor="note-title">Title</Label>
              <Input id="note-title" value={title} onChange={(e) => setTitle(e.target.value)} required />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="note-kind">Type</Label>
              <Select id="note-kind" value={kind} onChange={(e) => setKind(e.target.value as NoteKind)}>
                {NOTE_KINDS.map((k) => (
                  <option key={k.value} value={k.value}>
                    {k.label}
                  </option>
                ))}
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="note-body">Note</Label>
              <Textarea id="note-body" value={body} onChange={(e) => setBody(e.target.value)} rows={6} />
            </div>
            <DialogFooter className="sm:justify-between">
              {note ? (
                <Button type="button" variant="ghost" className="text-danger" onClick={remove} disabled={pending}>
                  <Trash2 /> Delete
                </Button>
              ) : (
                <span />
              )}
              <Button type="submit" disabled={pending || !title.trim()}>
                Save note
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </>
  );
}
