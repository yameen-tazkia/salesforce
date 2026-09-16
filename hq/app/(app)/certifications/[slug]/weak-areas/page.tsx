import Link from "next/link";
import { BookOpen, Layers, ListChecks, Link2 } from "lucide-react";
import { getCertificationContext } from "@/lib/server/context";
import { bucketByPriority, ACTIVITY_LABELS } from "@/modules/engine";
import type { TopicRecommendation } from "@/modules/engine";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Button } from "@/components/ui/button";
import { PageHeader } from "@/components/ui/misc";
import { NoteEditor } from "@/components/notes/NoteEditor";
import { StartPracticeButton } from "@/components/practice/StartPracticeButton";

export const metadata = { title: "Weak Areas" };

export default async function WeakAreasPage({ params }: { params: { slug: string } }) {
  const ctx = await getCertificationContext(params.slug);
  const buckets = bucketByPriority(ctx.recommendations);
  const base = `/certifications/${ctx.cert.slug}`;

  const Row = ({ r }: { r: TopicRecommendation }) => {
    const resources = ctx.resources.filter((x) => x.topicId === r.topicId || (x.domainId === r.domainId && !x.topicId)).length;
    const qCount = ctx.questions.filter((q) => q.topicId === r.topicId).length;
    return (
      <Card className="p-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <Link href={`${base}/topics/${r.topicId}`} className="text-sm font-semibold hover:underline">
                {r.topicName}
              </Link>
              <span className="text-xs text-muted-foreground">
                {r.domainName} · {r.domainWeight}%
              </span>
              <Badge variant="neutral" className="hq-numeral">
                priority {r.priorityScore}
              </Badge>
            </div>
            <p className="mt-1 text-xs text-muted-foreground">
              {r.reasons.join(" · ")} · {ACTIVITY_LABELS[r.recommendedActivity]} ~{r.recommendedDuration} min
            </p>
            <div className="mt-2 flex items-center gap-3">
              <Progress value={r.mastery} size="sm" className="max-w-xs" />
              <span className="hq-numeral text-sm font-semibold">{r.mastery}%</span>
            </div>
          </div>
          <div className="flex flex-wrap gap-1.5">
            <Button asChild variant="outline" size="sm">
              <Link href={`${base}/topics/${r.topicId}`}>
                <BookOpen /> Learn
              </Link>
            </Button>
            <StartPracticeButton slug={ctx.cert.slug} options={{ mode: "topic", topicId: r.topicId, count: Math.min(8, Math.max(1, qCount)) }} label="Practise" variant="outline" size="sm" />
            <Button asChild variant="outline" size="sm">
              <Link href={`${base}/flashcards?topic=${r.topicId}`}>
                <Layers /> Cards
              </Link>
            </Button>
            <Button asChild variant="outline" size="sm">
              <Link href={`${base}/topics/${r.topicId}#resources`}>
                <Link2 /> Resources ({resources})
              </Link>
            </Button>
            <NoteEditor links={{ certificationId: ctx.cert.id, domainId: r.domainId, topicId: r.topicId }} contextLabel={r.topicName} trigger={<Button variant="outline" size="sm"><ListChecks /> Note</Button>} />
          </div>
        </div>
      </Card>
    );
  };

  const Section = ({ title, tone, rows, blurb }: { title: string; tone: "danger" | "warning" | "success"; rows: TopicRecommendation[]; blurb: string }) => (
    <section>
      <div className="mb-3 flex items-center gap-2">
        <Badge variant={tone}>{title}</Badge>
        <span className="hq-numeral text-xs text-muted-foreground">{rows.length} topics</span>
        <span className="text-xs text-muted-foreground">· {blurb}</span>
      </div>
      {rows.length === 0 ? <p className="text-sm text-muted-foreground">None.</p> : <div className="space-y-2">{rows.map((r) => <Row key={r.topicId} r={r} />)}</div>}
    </section>
  );

  return (
    <div className="space-y-8">
      <PageHeader eyebrow="Identify gaps" title="Weak areas" description="Every topic ranked by the study recommendation engine: mastery gap, exam weighting, recent errors, staleness, coverage and confidence calibration." />
      <Section title="High priority" tone="danger" rows={buckets.high} blurb="score 60+ · study these first" />
      <Section title="Medium" tone="warning" rows={buckets.medium} blurb="score 40–59 · next in line" />
      <Section title="Low" tone="success" rows={buckets.low} blurb="below 40 · maintain" />
    </div>
  );
}
