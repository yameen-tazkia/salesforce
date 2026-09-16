import Link from "next/link";
import { notFound } from "next/navigation";
import { getCertificationContext } from "@/lib/server/context";
import { Breadcrumbs, Callout, PageHeader } from "@/components/ui/misc";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { SessionRunner } from "@/components/study/SessionRunner";
import { formatMinutes } from "@/lib/utils";

export default async function SessionPage({ params, searchParams }: { params: { slug: string; sessionId: string }; searchParams: { done?: string } }) {
  const ctx = await getCertificationContext(params.slug);
  const session = ctx.sessions.find((s) => s.id === params.sessionId);
  if (!session) notFound();
  const base = `/certifications/${ctx.cert.slug}`;
  const focus = session.topicIds.map((id) => ctx.topics.find((t) => t.id === id)?.name).filter(Boolean);
  const perf = session.performanceSummary;

  return (
    <div className="mx-auto max-w-3xl">
      <Breadcrumbs items={[{ label: ctx.cert.shortName, href: base }, { label: "Study Plan", href: `${base}/study` }, { label: "Session" }]} />
      <PageHeader eyebrow={`${session.sessionType} · ${session.mode}`} title={`${formatMinutes(session.durationMinutes)} session`} description={focus.length ? `Focus: ${focus.join(", ")}` : undefined} />

      {perf && (
        <Card className="mb-6 p-5">
          <p className="hq-eyebrow">Session complete</p>
          <dl className="mt-2 grid grid-cols-2 gap-4 sm:grid-cols-4">
            <div>
              <dt className="text-xs text-muted-foreground">Items</dt>
              <dd className="hq-numeral text-xl font-semibold">
                {perf.itemsCompleted}/{perf.itemsTotal}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-muted-foreground">Questions</dt>
              <dd className="hq-numeral text-xl font-semibold">
                {perf.questionsCorrect}/{perf.questionsAnswered}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-muted-foreground">Flashcards</dt>
              <dd className="hq-numeral text-xl font-semibold">{perf.flashcardsReviewed}</dd>
            </div>
            <div>
              <dt className="text-xs text-muted-foreground">Minutes logged</dt>
              <dd className="hq-numeral text-xl font-semibold">{perf.minutesLogged}</dd>
            </div>
          </dl>
          <div className="mt-4 flex flex-wrap gap-2">
            <Button asChild>
              <Link href={base}>See updated readiness</Link>
            </Button>
            <Button asChild variant="outline">
              <Link href={`${base}/study`}>Plan the next session</Link>
            </Button>
          </div>
        </Card>
      )}
      {!perf && searchParams.done && <Callout tone="success" className="mb-4">Session marked complete.</Callout>}

      <SessionRunner
        slug={ctx.cert.slug}
        session={session}
        topics={ctx.topics}
        resources={ctx.resources}
        questions={ctx.questions}
        flashcards={ctx.flashcards}
        dueIds={[...ctx.flashcardsDueIds]}
      />
    </div>
  );
}
