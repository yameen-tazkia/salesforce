import Link from "next/link";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/modules/auth";
import { getStore } from "@/modules/data";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { EmptyState, PageHeader } from "@/components/ui/misc";
import { SaveButton } from "@/components/knowledge/SaveButton";

export const dynamic = "force-dynamic";
export const metadata = { title: "Saved" };

export default async function SavedPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  const store = getStore();
  const saved = await store.list("saved_items", { userId: user.id }, { orderBy: "createdAt", direction: "desc" });
  const [questions, resources, topics, flashcards, certs] = await Promise.all([
    store.list("practice_questions"),
    store.list("resources"),
    store.list("topics"),
    store.list("flashcards"),
    store.list("certifications"),
  ]);
  const certSlug = (certId: string | null) => certs.find((c) => c.id === certId)?.slug ?? certs[0]?.slug;

  const rows = saved
    .map((s) => {
      if (s.itemType === "question") {
        const q = questions.find((x) => x.id === s.itemId);
        return q ? { s, title: q.question, subtitle: q.scenario.slice(0, 120) + "…", href: `/certifications/${certSlug(q.certificationId)}/topics/${q.topicId}` } : null;
      }
      if (s.itemType === "resource") {
        const r = resources.find((x) => x.id === s.itemId);
        return r ? { s, title: r.title, subtitle: r.source, href: r.url ?? `/certifications/${certSlug(r.certificationId)}/resources` } : null;
      }
      if (s.itemType === "topic") {
        const t = topics.find((x) => x.id === s.itemId);
        return t ? { s, title: t.name, subtitle: t.description, href: `/certifications/${certSlug(null)}/topics/${t.id}` } : null;
      }
      if (s.itemType === "flashcard") {
        const f = flashcards.find((x) => x.id === s.itemId);
        return f ? { s, title: f.front, subtitle: f.back, href: `/certifications/${certSlug(f.certificationId)}/flashcards?topic=${f.topicId}` } : null;
      }
      return null;
    })
    .filter((r): r is NonNullable<typeof r> => Boolean(r));

  return (
    <div className="hq-page space-y-6">
      <PageHeader eyebrow="Personal" title="Saved" description="Questions, resources, topics and cards you bookmarked." />
      {rows.length === 0 ? (
        <EmptyState title="Nothing saved yet" description="Use the bookmark icon on questions, resources and topics." />
      ) : (
        <div className="grid gap-3 md:grid-cols-2">
          {rows.map(({ s, title, subtitle, href }) => (
            <Card key={s.id} className="flex items-start gap-3 p-4">
              <div className="min-w-0 flex-1">
                <Badge variant="neutral">{s.itemType.replace("_", " ")}</Badge>
                <h3 className="mt-2 text-sm font-semibold">
                  {href.startsWith("http") ? (
                    <a href={href} target="_blank" rel="noreferrer" className="hover:underline">{title}</a>
                  ) : (
                    <Link href={href} className="hover:underline">{title}</Link>
                  )}
                </h3>
                <p className="mt-1 line-clamp-2 text-xs text-muted-foreground">{subtitle}</p>
              </div>
              <SaveButton itemType={s.itemType} itemId={s.itemId} saved />
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
