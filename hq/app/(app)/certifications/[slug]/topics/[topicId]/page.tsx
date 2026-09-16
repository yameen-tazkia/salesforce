import Link from "next/link";
import { notFound } from "next/navigation";
import { getCertificationContext } from "@/lib/server/context";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Breadcrumbs, PageHeader, Stat } from "@/components/ui/misc";
import { Progress } from "@/components/ui/progress";
import { ResourceCard } from "@/components/knowledge/ResourceCard";
import { NoteEditor } from "@/components/notes/NoteEditor";
import { StartPracticeButton } from "@/components/practice/StartPracticeButton";
import { SessionStarter } from "@/components/study/SessionStarter";
import { LogStudyButton } from "@/components/study/LogStudyButton";
import { SaveButton } from "@/components/knowledge/SaveButton";
import { ACTIVITY_LABELS } from "@/modules/engine";
import { pct, relativeTime } from "@/lib/utils";

export default async function TopicPage({ params }: { params: { slug: string; topicId: string } }) {
  const ctx = await getCertificationContext(params.slug);
  const topic = ctx.topics.find((t) => t.id === params.topicId);
  if (!topic) notFound();
  const base = `/certifications/${ctx.cert.slug}`;
  const domain = ctx.domains.find((d) => d.id === topic.examDomainId)!;
  const objective = ctx.objectives.find((o) => o.id === topic.examObjectiveId)!;
  const m = ctx.mastery.find((x) => x.topicId === topic.id);
  const rec = ctx.recommendations.find((r) => r.topicId === topic.id);
  const questions = ctx.questions.filter((q) => q.topicId === topic.id);
  const cards = ctx.flashcards.filter((f) => f.topicId === topic.id);
  const resources = ctx.resources.filter((r) => r.topicId === topic.id || (r.domainId === topic.examDomainId && !r.topicId));
  const notes = ctx.notes.filter((n) => n.links.topicId === topic.id);
  const savedIds = new Set(ctx.savedItems.map((s) => `${s.itemType}:${s.itemId}`));
  const rank = ctx.recommendations.findIndex((r) => r.topicId === topic.id) + 1;

  return (
    <div>
      <Breadcrumbs items={[{ label: ctx.cert.shortName, href: base }, { label: domain.name, href: `${base}/domains/${domain.id}` }, { label: topic.name }]} />
      <PageHeader
        eyebrow={`${domain.name} · ${domain.weight}% · ${objective.name}`}
        title={topic.name}
        description={topic.description}
        actions={
          <>
            <SaveButton itemType="topic" itemId={topic.id} saved={savedIds.has(`topic:${topic.id}`)} label />
            <NoteEditor links={{ certificationId: ctx.cert.id, domainId: domain.id, objectiveId: objective.id, topicId: topic.id }} contextLabel={topic.name} />
          </>
        }
      />

      <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_340px]">
        <div className="space-y-6">
          <Card className="p-5">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <p className="hq-eyebrow">Mastery</p>
                <p className="hq-numeral mt-1 text-4xl font-semibold">{m?.masteryScore ?? 0}%</p>
              </div>
              <dl className="grid grid-cols-2 gap-x-6 gap-y-3 sm:grid-cols-4">
                <Stat label="Questions" value={m?.questionsAttempted ?? 0} hint={`${m?.questionsCorrect ?? 0} correct`} />
                <Stat label="Accuracy" value={pct(m?.accuracy)} hint={m?.recentAccuracy != null ? `recent ${m.recentAccuracy}%` : undefined} />
                <Stat label="Confidence" value={m?.confidence != null ? `${m.confidence.toFixed(1)} / 5` : "—"} />
                <Stat label="Study time" value={`${Math.round(m?.studyTimeMinutes ?? 0)} min`} hint={`practised ${relativeTime(m?.lastPracticedAt).toLowerCase()}`} />
              </dl>
            </div>
            <Progress value={m?.masteryScore ?? 0} className="mt-4" />
            {m && m.questionsAttempted > 0 && (
              <div className="mt-4 grid grid-cols-3 gap-3 text-xs">
                {(["easy", "medium", "hard"] as const).map((d) => {
                  const p = m.difficultyPerformance[d];
                  return (
                    <div key={d} className="rounded-md border border-border px-3 py-2">
                      <p className="capitalize text-muted-foreground">{d}</p>
                      <p className="hq-numeral font-semibold">
                        {p.attempted ? `${Math.round((p.correct / p.attempted) * 100)}%` : "—"} <span className="font-normal text-muted-foreground">({p.correct}/{p.attempted})</span>
                      </p>
                    </div>
                  );
                })}
              </div>
            )}
          </Card>

          <Card className="p-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="hq-h2">Study this topic</h2>
              <div className="flex flex-wrap gap-2">
                <StartPracticeButton slug={ctx.cert.slug} options={{ mode: "topic", topicId: topic.id, count: Math.min(8, Math.max(1, questions.length)) }} label={`Practise (${questions.length})`} variant="outline" size="sm" />
                <Button asChild variant="outline" size="sm">
                  <Link href={`${base}/flashcards?topic=${topic.id}`}>Flashcards ({cards.length})</Link>
                </Button>
                <LogStudyButton slug={ctx.cert.slug} topicId={topic.id} domainId={domain.id} />
              </div>
            </div>
            {topic.keywords.length > 0 && (
              <p className="mt-3 flex flex-wrap gap-1.5">
                {topic.keywords.map((k) => (
                  <Badge key={k} variant="neutral" className="normal-case tracking-normal">
                    {k}
                  </Badge>
                ))}
              </p>
            )}
            <div className="mt-5 border-t border-border pt-4">
              <p className="hq-eyebrow mb-3">Focused session</p>
              <SessionStarter slug={ctx.cert.slug} defaultMinutes={rec?.recommendedDuration ?? ctx.settings.preferredSessionMinutes} focusTopicId={topic.id} focusTopicName={topic.name} compact />
            </div>
          </Card>

          <section>
            <h2 className="hq-h2 mb-3">Resources</h2>
            {resources.length === 0 ? (
              <p className="text-sm text-muted-foreground">No resources linked to this topic yet.</p>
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
              <CardTitle className="flex items-center justify-between">
                Recommendation {rec && <Badge variant={rec.priorityScore >= 60 ? "danger" : rec.priorityScore >= 40 ? "warning" : "neutral"}>priority {rec.priorityScore}</Badge>}
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-2 text-sm">
              {rec ? (
                <>
                  <p>
                    <span className="font-medium">{ACTIVITY_LABELS[rec.recommendedActivity]}</span> for about {rec.recommendedDuration} minutes. Ranked #{rank} of {ctx.recommendations.length} topics.
                  </p>
                  <ul className="list-disc space-y-0.5 pl-4 text-muted-foreground">
                    {rec.reasons.map((r) => (
                      <li key={r}>{r}</li>
                    ))}
                  </ul>
                  <dl className="mt-2 grid grid-cols-2 gap-1 text-2xs text-muted-foreground">
                    <dt>Gap</dt>
                    <dd className="hq-numeral text-right">{rec.components.gap}</dd>
                    <dt>Exam weight</dt>
                    <dd className="hq-numeral text-right">{rec.components.examWeight}</dd>
                    <dt>Recent errors</dt>
                    <dd className="hq-numeral text-right">{rec.components.recentErrors}</dd>
                    <dt>Staleness</dt>
                    <dd className="hq-numeral text-right">{rec.components.staleness}</dd>
                  </dl>
                </>
              ) : (
                <p className="text-muted-foreground">No recommendation available.</p>
              )}
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-2">
              <CardTitle>Notes ({notes.length})</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              {notes.length === 0 && <p className="text-sm text-muted-foreground">Capture concepts, exam clues and consultant insights here.</p>}
              {notes.map((n) => (
                <div key={n.id} className="rounded-md border border-border p-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-sm font-medium">{n.title}</p>
                    <NoteEditor note={n} trigger={<button className="text-2xs text-muted-foreground hover:text-foreground">Edit</button>} />
                  </div>
                  <p className="mt-1 whitespace-pre-wrap text-xs text-muted-foreground">{n.body}</p>
                </div>
              ))}
            </CardContent>
          </Card>
        </aside>
      </div>
    </div>
  );
}
