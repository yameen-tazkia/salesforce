import Link from "next/link";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/modules/auth";
import { getStore } from "@/modules/data";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { EmptyState, PageHeader } from "@/components/ui/misc";
import { NoteEditor } from "@/components/notes/NoteEditor";
import { NOTE_KINDS } from "@/lib/note-kinds";
import { relativeTime } from "@/lib/utils";

export const dynamic = "force-dynamic";
export const metadata = { title: "Notes" };

export default async function NotesPage({ searchParams }: { searchParams: { kind?: string } }) {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  const store = getStore();
  const all = await store.list("notes", { userId: user.id }, { orderBy: "updatedAt", direction: "desc" });
  const notes = searchParams.kind ? all.filter((n) => n.kind === searchParams.kind) : all;
  const topics = await store.list("topics");
  const domains = await store.list("exam_domains");
  const certs = await store.list("certifications");
  const linkLabel = (n: (typeof notes)[number]) => {
    const t = topics.find((x) => x.id === n.links.topicId);
    const d = domains.find((x) => x.id === n.links.domainId);
    const c = certs.find((x) => x.id === n.links.certificationId);
    const label = t?.name ?? d?.name ?? c?.shortName;
    const href = c && t ? `/certifications/${c.slug}/topics/${t.id}` : c && d ? `/certifications/${c.slug}/domains/${d.id}` : c ? `/certifications/${c.slug}` : null;
    return { label, href };
  };

  return (
    <div className="hq-page space-y-6">
      <PageHeader eyebrow="Personal" title="Notes" description="Concepts, exam clues, consultant insights, open questions and reminders, linked to the blueprint." actions={<NoteEditor />} />
      <div className="flex flex-wrap gap-1.5 text-xs">
        <Link href="/notes" className={`rounded-full border px-3 py-1 ${!searchParams.kind ? "border-primary bg-primary-soft text-primary" : "border-border hover:bg-accent"}`}>All ({all.length})</Link>
        {NOTE_KINDS.map((k) => (
          <Link key={k.value} href={`/notes?kind=${k.value}`} className={`rounded-full border px-3 py-1 ${searchParams.kind === k.value ? "border-primary bg-primary-soft text-primary" : "border-border hover:bg-accent"}`}>
            {k.label} ({all.filter((n) => n.kind === k.value).length})
          </Link>
        ))}
      </div>
      {notes.length === 0 ? (
        <EmptyState title="No notes yet" description="Add notes from any topic, domain, question or here." action={<NoteEditor />} />
      ) : (
        <div className="grid gap-3 md:grid-cols-2">
          {notes.map((n) => {
            const l = linkLabel(n);
            return (
              <Card key={n.id} className="p-4">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <Badge variant="neutral">{NOTE_KINDS.find((k) => k.value === n.kind)?.label}</Badge>
                    <h3 className="mt-2 text-sm font-semibold">{n.title}</h3>
                  </div>
                  <NoteEditor note={n} trigger={<button className="text-xs text-muted-foreground hover:text-foreground">Edit</button>} />
                </div>
                <p className="mt-2 whitespace-pre-wrap text-sm text-muted-foreground">{n.body}</p>
                <p className="mt-3 text-2xs text-muted-foreground">
                  {l.label && (l.href ? <Link href={l.href} className="text-primary hover:underline">{l.label}</Link> : l.label)}
                  {l.label && " · "}
                  updated {relativeTime(n.updatedAt)}
                </p>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
