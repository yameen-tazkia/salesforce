import Link from "next/link";
import { getCertificationContext } from "@/lib/server/context";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { PageHeader } from "@/components/ui/misc";
import { FlashcardDeck } from "@/components/study/FlashcardDeck";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

export const metadata = { title: "Flashcards" };

export default async function FlashcardsPage({ params, searchParams }: { params: { slug: string }; searchParams: { topic?: string; domain?: string; all?: string } }) {
  const ctx = await getCertificationContext(params.slug);
  const base = `/certifications/${ctx.cert.slug}/flashcards`;
  const stateByCard = new Map(ctx.flashcardStates.map((s) => [s.flashcardId, s]));
  let cards = ctx.flashcards;
  const topic = searchParams.topic ? ctx.topics.find((t) => t.id === searchParams.topic) : undefined;
  const domain = searchParams.domain ? ctx.domains.find((d) => d.id === searchParams.domain) : undefined;
  if (topic) cards = cards.filter((c) => c.topicId === topic.id);
  else if (domain) cards = cards.filter((c) => c.domainId === domain.id);
  const due = cards.filter((c) => ctx.flashcardsDueIds.has(c.id));
  const deck = searchParams.all || due.length === 0 ? cards : due;
  // Due first, then by recommendation priority.
  const priority = new Map(ctx.recommendations.map((r) => [r.topicId, r.priorityScore]));
  const ordered = [...deck].sort((a, b) => {
    const da = ctx.flashcardsDueIds.has(a.id) ? 0 : 1;
    const db = ctx.flashcardsDueIds.has(b.id) ? 0 : 1;
    return da - db || (priority.get(b.topicId) ?? 0) - (priority.get(a.topicId) ?? 0);
  });
  const reviewedTotal = ctx.flashcardStates.filter((s) => s.lastReviewedAt).length;

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Spaced review"
        title="Flashcards"
        description={`${ctx.flashcards.length} cards · ${ctx.flashcardsDueIds.size} due now · ${reviewedTotal} reviewed at least once. Ratings reschedule each card (Again → 10 min, Good → 1, 3 days, then growing).`}
      />

      <div className="flex flex-wrap items-center gap-2 text-xs">
        <Link href={base} className={cn("rounded-full border px-3 py-1", !topic && !domain ? "border-primary bg-primary-soft text-primary" : "border-border hover:bg-accent")}>
          All domains
        </Link>
        {ctx.domains.map((d) => {
          const n = ctx.flashcards.filter((c) => c.domainId === d.id && ctx.flashcardsDueIds.has(c.id)).length;
          return (
            <Link key={d.id} href={`${base}?domain=${d.id}`} className={cn("rounded-full border px-3 py-1", domain?.id === d.id ? "border-primary bg-primary-soft text-primary" : "border-border hover:bg-accent")}>
              {d.name}
              {n > 0 && <span className="hq-numeral ml-1 text-muted-foreground">({n})</span>}
            </Link>
          );
        })}
      </div>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_300px]">
        <div>
          {topic && (
            <p className="mb-3 text-sm text-muted-foreground">
              Topic: <span className="font-medium text-foreground">{topic.name}</span>
            </p>
          )}
          {ordered.length === 0 ? (
            <Card className="p-8 text-center">
              <p className="text-sm font-semibold">No cards here yet</p>
              <p className="mt-1 text-sm text-muted-foreground">Try another domain or topic.</p>
            </Card>
          ) : (
            <>
              <p className="mb-3 text-xs text-muted-foreground">
                {searchParams.all || due.length === 0 ? `Reviewing all ${ordered.length} cards in this set.` : `Reviewing ${ordered.length} due card${ordered.length === 1 ? "" : "s"}.`}{" "}
                {!searchParams.all && due.length > 0 && due.length < cards.length && (
                  <Link href={`${base}?${topic ? `topic=${topic.id}&` : domain ? `domain=${domain.id}&` : ""}all=1`} className="text-primary hover:underline">
                    Review all {cards.length} instead
                  </Link>
                )}
              </p>
              <FlashcardDeck slug={ctx.cert.slug} cards={ordered} dueIds={[...ctx.flashcardsDueIds]} topics={ctx.topics} />
            </>
          )}
        </div>
        <aside>
          <Card>
            <CardHeader className="pb-2">
              <CardTitle>Upcoming reviews</CardTitle>
            </CardHeader>
            <CardContent>
              <ul className="space-y-2 text-sm">
                {ctx.flashcards
                  .filter((c) => stateByCard.get(c.id)?.lastReviewedAt)
                  .sort((a, b) => (stateByCard.get(a.id)!.nextReviewAt < stateByCard.get(b.id)!.nextReviewAt ? -1 : 1))
                  .slice(0, 8)
                  .map((c) => {
                    const st = stateByCard.get(c.id)!;
                    const dueNow = ctx.flashcardsDueIds.has(c.id);
                    return (
                      <li key={c.id} className="flex items-center justify-between gap-2">
                        <span className="truncate">{c.front}</span>
                        <Badge variant={dueNow ? "warning" : "neutral"}>{dueNow ? "due" : `${Math.max(1, Math.round((new Date(st.nextReviewAt).getTime() - ctx.now.getTime()) / 86400000))}d`}</Badge>
                      </li>
                    );
                  })}
                {reviewedTotal === 0 && <li className="text-muted-foreground">Review a card to start scheduling.</li>}
              </ul>
            </CardContent>
          </Card>
        </aside>
      </div>
    </div>
  );
}
