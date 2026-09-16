import Link from "next/link";
import { notFound } from "next/navigation";
import { getCertificationContext } from "@/lib/server/context";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Breadcrumbs, PageHeader, Stat } from "@/components/ui/misc";
import { TopicRow } from "@/components/certification/TopicRow";
import { HBars } from "@/components/analytics/charts";
import { ResourceCard } from "@/components/knowledge/ResourceCard";
import { NoteEditor } from "@/components/notes/NoteEditor";
import { StartPracticeButton } from "@/components/practice/StartPracticeButton";
import { analyzeCalibration } from "@/modules/engine";
import { pct, relativeTime } from "@/lib/utils";

export default async function DomainPage({ params }: { params: { slug: string; domainId: string } }) {
  const ctx = await getCertificationContext(params.slug);
  const domain = ctx.domains.find((d) => d.id === params.domainId);
  if (!domain) notFound();
  const base = `/certifications/${ctx.cert.slug}`;
  const dm = ctx.domainMastery.find((m) => m.examDomainId === domain.id);
  const objectives = ctx.objectives.filter((o) => o.examDomainId === domain.id);
  const topics = ctx.topics.filter((t) => t.examDomainId === domain.id);
  const answers = ctx.answers.filter((a) => a.domainId === domain.id);
  const calibration = analyzeCalibration(answers, domain.name);
  const resources = ctx.resources.filter((r) => r.domainId === domain.id);
  const notes = ctx.notes.filter((n) => n.links.domainId === domain.id || topics.some((t) => t.id === n.links.topicId));
  const recs = ctx.recommendations.filter((r) => r.domainId === domain.id);
  const savedIds = new Set(ctx.savedItems.map((s) => `${s.itemType}:${s.itemId}`));

  return (
    <div>
      <Breadcrumbs items={[{ label: ctx.cert.shortName, href: base }, { label: "Blueprint", href: `${base}/blueprint` }, { label: domain.name }]} />
      <PageHeader
        eyebrow={`Domain · ${domain.weight}% of the exam`}
        title={domain.name}
        description={domain.description}
        actions={
          <>
            <StartPracticeButton slug={ctx.cert.slug} options={{ mode: "domain", domainId: domain.id, count: 8 }} label="Practise this domain" />
            <NoteEditor links={{ certificationId: ctx.cert.id, domainId: domain.id }} contextLabel={domain.name} />
          </>
        }
      />

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        <Card className="p-4 lg:col-span-2">
          <p className="hq-eyebrow">Mastery</p>
          <p className="hq-numeral mt-1 text-4xl font-semibold">{dm?.masteryScore ?? 0}%</p>
          <p className="mt-1 text-xs text-muted-foreground">
            {dm?.topicsCovered ?? 0} of {topics.length} topics touched · counts untouched topics as zero
          </p>
        </Card>
        <Card className="p-4">
          <Stat label="Questions" value={dm?.questionsAttempted ?? 0} hint={`${dm?.questionsCorrect ?? 0} correct`} />
        </Card>
        <Card className="p-4">
          <Stat label="Accuracy" value={pct(dm?.accuracy)} />
        </Card>
        <Card className="p-4">
          <Stat label="Confidence" value={dm?.confidence != null ? `${dm.confidence.toFixed(1)} / 5` : "—"} hint={`Last practised ${relativeTime(dm?.lastPracticedAt).toLowerCase()}`} />
        </Card>
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,1fr)_320px]">
        <div className="space-y-6">
          <section>
            <h2 className="hq-h2 mb-3">Objectives and topics</h2>
            <div className="space-y-3">
              {objectives.map((o) => (
                <Card key={o.id}>
                  <CardHeader className="pb-2">
                    <CardTitle className="flex items-start justify-between gap-2">
                      <span>{o.name}</span>
                      <Badge variant={o.source === "official" ? "success" : "warning"}>{o.source}</Badge>
                    </CardTitle>
                    <p className="text-xs text-muted-foreground">{o.description}</p>
                  </CardHeader>
                  <CardContent className="divide-y divide-border">
                    {ctx.topics
                      .filter((t) => t.examObjectiveId === o.id)
                      .map((t) => (
                        <TopicRow key={t.id} topic={t} mastery={ctx.mastery.find((m) => m.topicId === t.id)} href={`${base}/topics/${t.id}`} priority={recs.find((r) => r.topicId === t.id)?.priorityScore} />
                      ))}
                  </CardContent>
                </Card>
              ))}
            </div>
          </section>

          <section>
            <h2 className="hq-h2 mb-3">Resources</h2>
            {resources.length === 0 ? (
              <p className="text-sm text-muted-foreground">No domain-specific resources yet.</p>
            ) : (
              <div className="grid gap-3 md:grid-cols-2">
                {resources.map((r) => (
                  <ResourceCard key={r.id} slug={ctx.cert.slug} resource={r} progress={ctx.resourceProgress.find((p) => p.resourceId === r.id)} saved={savedIds.has(`resource:${r.id}`)} />
                ))}
              </div>
            )}
          </section>
        </div>

        <aside className="space-y-4">
          <Card>
            <CardHeader className="pb-2">
              <CardTitle>Performance by topic</CardTitle>
            </CardHeader>
            <CardContent>
              <HBars rows={topics.map((t) => ({ label: t.name, value: ctx.mastery.find((m) => m.topicId === t.id)?.masteryScore ?? 0 }))} />
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-2">
              <CardTitle>Confidence check</CardTitle>
            </CardHeader>
            <CardContent className="text-sm text-muted-foreground">{calibration.message}</CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-2">
              <CardTitle>Notes ({notes.length})</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              {notes.length === 0 && <p className="text-sm text-muted-foreground">No notes for this domain yet.</p>}
              {notes.slice(0, 5).map((n) => (
                <div key={n.id} className="rounded-md border border-border p-2.5">
                  <p className="text-sm font-medium">{n.title}</p>
                  <p className="line-clamp-2 text-xs text-muted-foreground">{n.body}</p>
                </div>
              ))}
              {notes.length > 0 && (
                <Button asChild variant="link" size="sm" className="px-0">
                  <Link href="/notes">All notes</Link>
                </Button>
              )}
            </CardContent>
          </Card>
        </aside>
      </div>
    </div>
  );
}
