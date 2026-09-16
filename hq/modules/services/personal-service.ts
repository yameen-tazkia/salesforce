import "server-only";
import type { Note, NoteKind, NoteLinks, ResourceProgressStatus, SavedItem, SavedItemType, Theme, UserCertification } from "@/modules/core/types";
import type { CurrentUser } from "@/modules/auth";
import { getStore } from "@/modules/data";
import { nowIso, uid } from "@/lib/utils";

export async function saveNote(user: CurrentUser, input: { id?: string; title: string; body: string; kind: NoteKind; links?: NoteLinks }): Promise<Note> {
  const store = getStore();
  const existing = input.id ? await store.get("notes", { id: input.id }) : null;
  if (existing && existing.userId !== user.id) throw new Error("Note not found");
  const note: Note = {
    id: existing?.id ?? uid("note"),
    userId: user.id,
    title: input.title.trim() || "Untitled note",
    body: input.body,
    kind: input.kind,
    links: { ...(existing?.links ?? {}), ...(input.links ?? {}) },
    createdAt: existing?.createdAt ?? nowIso(),
    updatedAt: nowIso(),
  };
  await store.upsert("notes", note);
  return note;
}

export async function deleteNote(user: CurrentUser, id: string): Promise<void> {
  const store = getStore();
  const note = await store.get("notes", { id });
  if (note && note.userId === user.id) await store.remove("notes", { id });
}

export async function toggleSaved(user: CurrentUser, itemType: SavedItemType, itemId: string): Promise<boolean> {
  const store = getStore();
  const all = await store.list("saved_items", { userId: user.id, itemType, itemId });
  if (all.length) {
    for (const s of all) await store.remove("saved_items", { id: s.id });
    return false;
  }
  const row: SavedItem = { id: uid("saved"), userId: user.id, itemType, itemId, createdAt: nowIso() };
  await store.insert("saved_items", row);
  return true;
}

export async function updateSettings(user: CurrentUser, patch: { displayName?: string; dailyStudyMinutes?: number; preferredSessionMinutes?: number; theme?: Theme }): Promise<void> {
  const store = getStore();
  const clean: Record<string, unknown> = { updatedAt: nowIso() };
  if (patch.displayName !== undefined) clean.displayName = patch.displayName.trim() || user.name;
  if (patch.dailyStudyMinutes !== undefined) clean.dailyStudyMinutes = Math.max(5, Math.min(480, Math.round(patch.dailyStudyMinutes)));
  if (patch.preferredSessionMinutes !== undefined) clean.preferredSessionMinutes = Math.max(5, Math.min(180, Math.round(patch.preferredSessionMinutes)));
  if (patch.theme !== undefined) clean.theme = patch.theme;
  await store.update("user_settings", { userId: user.id }, clean);
}

export async function setTargetExamDate(user: CurrentUser, certificationId: string, date: string | null): Promise<UserCertification | null> {
  const store = getStore();
  return store.update("user_certifications", { userId: user.id, certificationId }, { targetExamDate: date, updatedAt: nowIso() });
}

export async function setCertificationStatus(user: CurrentUser, certificationId: string, status: UserCertification["status"]): Promise<void> {
  const store = getStore();
  await store.update("user_certifications", { userId: user.id, certificationId }, {
    status,
    completedAt: status === "passed" ? nowIso() : null,
    updatedAt: nowIso(),
  });
}

export async function setResourceProgress(user: CurrentUser, resourceId: string, status: ResourceProgressStatus, notes?: string): Promise<void> {
  const store = getStore();
  const existing = await store.get("resource_progress", { userId: user.id, resourceId });
  await store.upsert("resource_progress", {
    userId: user.id,
    resourceId,
    status,
    notes: notes ?? existing?.notes ?? "",
    completedAt: status === "complete" ? (existing?.completedAt ?? nowIso()) : null,
    updatedAt: nowIso(),
  });
}
