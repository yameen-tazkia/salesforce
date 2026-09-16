import Link from "next/link";
import { getCertificationContext } from "@/lib/server/context";
import { DomainCard } from "@/components/certification/DomainCard";
import { ReadinessRing } from "@/components/certification/ReadinessScore";
import { TodaysFocus } from "@/components/study/NextActionCard";
import { RecommendationList } from "@/components/study/RecommendationList";
import { TrendChart, CalibrationBars } from "@/components/analytics/charts";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { SectionHeader, Stat } from "@/components/ui/misc";
import { formatMinutes, pct } from "@/lib/utils";

export default async function CertificationOverviewPage({ params }: { params: { slug: string } }) {
  const ctx = await getCertificationContext(params.slug);
  const { readiness, recommendations, phase, calibration } = ctx;
  const trend = ctx.snapshots.map((s) => ({ x: new Date(s.at).toLocaleDateString("en-GB", { day: "numeric", month: "short" }), y: s.readinessScore }));
  const base = `/certifications/${ctx.cert.slug}`;

  return (
    <div className="space-y-8">
      <section className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_340px]">
        <Card className="p-5 sm:p-6">
          <div className="flex flex-col gap-6 sm:flex-row sm:items-center">
            <ReadinessRing value={readiness.readinessScore} size={148} label={readiness.readinessLabel} />
            <div className="flex-1">
              <p className="hq-eyebrow">Certification readiness</p>
              <p className="mt-1 text-sm text-muted-foreground">
                {readiness.gapToPass > 0
                  ? `${readiness.gapToPass} points below the ${readiness.passingScore}% pass mark. Readiness weights every domain by its exam weighting and requires coverage; it is not an average.`
                  : `At or above the ${readiness.passingScore}% pass mark. Keep mastery warm with mixed, timed practice.`}
              </p>
              <dl className="mt-4 grid grid-cols-2 gap-x-6 gap-y-4 sm:grid-cols-3">
                <Stat label="Questions" value={readiness.questionsAnswered} />
                <Stat label="Accuracy" value={pct(readiness.accuracy)} />
                <Stat label="Study time" value={formatMinutes(ctx.totalStudyMinutes + readiness.questionsAnswered * 2)} />
                <Stat label="Streak" value={`${ctx.streakDays} d`} hint="days with activity" />
                <Stat label="Strongest" value={readiness.strongestDomain ? `${readiness.strongestDomain.mastery}%` : "—"} hint={readiness.strongestDomain?.name} tone="success" />
                <Stat label="Weakest" value={readiness.weakestDomain ? `${readiness.weakestDomain.mastery}%` : "—"} hint={readiness.weakestDomain?.name} tone="danger" />
              </dl>
            </div>
          </div>
          <div className="mt-5 border-t border-border pt-4">
            <div className="mb-2 flex items-center justify-between">
              <p className="hq-eyebrow">Readiness trend</p>
              <p className="text-2xs text-muted-foreground">coverage {Math.round(readiness.coverage * 100)}% · weighted mastery {readiness.weightedMastery}%</p>
            </div>
            <TrendChart points={trend} target={readiness.passingScore} height={130} />
          </div>
        </Card>

        <div className="space-y-4">
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="flex items-center justify-between">
                Preparation phase <Badge>{phase.label}</Badge>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-2 text-sm">
              <p className="font-medium">{phase.goal}</p>
              <p className="text-muted-foreground">{phase.description}</p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-2">
              <CardTitle>Confidence vs accuracy</CardTitle>
            </CardHeader>
            <CardContent>
              <CalibrationBars levels={calibration.levels} />
              <p className="mt-3 text-xs text-muted-foreground">{calibration.message}</p>
            </CardContent>
          </Card>
        </div>
      </section>

      <TodaysFocus action={ctx.nextAction} top={recommendations[0]} certSlug={ctx.cert.slug} />

      <section>
        <SectionHeader
          title="Domain mastery"
          description="Weighted by the exam blueprint. Click a domain to see objectives and topics."
          action={
            <Link href={`${base}/blueprint`} className="text-xs text-muted-foreground hover:text-foreground">
              Full blueprint
            </Link>
          }
        />
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          {ctx.domains.map((d) => (
            <DomainCard key={d.id} domain={d} mastery={ctx.domainMastery.find((m) => m.examDomainId === d.id)} href={`${base}/domains/${d.id}`} />
          ))}
        </div>
      </section>

      <section className="grid gap-6 lg:grid-cols-2">
        <div>
          <SectionHeader title="What to study next" action={<Link href={`${base}/weak-areas`} className="text-xs text-muted-foreground hover:text-foreground">All weak areas</Link>} />
          <Card className="px-4">
            <RecommendationList recs={recommendations} certSlug={ctx.cert.slug} limit={6} />
          </Card>
        </div>
        <div>
          <SectionHeader title="Risk areas" description="Low mastery in heavily weighted domains." />
          <Card className="px-4">
            {readiness.riskAreas.length === 0 ? (
              <p className="py-6 text-sm text-muted-foreground">No risk areas. Every topic is above 50% mastery.</p>
            ) : (
              <ul className="divide-y divide-border">
                {readiness.riskAreas.map((r) => (
                  <li key={r.topicId} className="flex items-center gap-3 py-3 text-sm">
                    <Link href={`${base}/topics/${r.topicId}`} className="min-w-0 flex-1 truncate font-medium hover:underline">
                      {r.topicName}
                    </Link>
                    <span className="text-xs text-muted-foreground">{r.domainName} · {r.weight}%</span>
                    <span className="hq-numeral w-10 text-right font-semibold text-danger">{r.mastery}%</span>
                  </li>
                ))}
              </ul>
            )}
          </Card>
        </div>
      </section>
    </div>
  );
}
