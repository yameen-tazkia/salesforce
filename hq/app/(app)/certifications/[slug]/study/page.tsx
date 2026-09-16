import Link from "next/link";
import { getCertificationContext } from "@/lib/server/context";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { PageHeader, SectionHeader } from "@/components/ui/misc";
import { SessionStarter } from "@/components/study/SessionStarter";
import { RecommendationList } from "@/components/study/RecommendationList";
import { TargetDateForm } from "@/components/certification/TargetDateForm";
import { TodaysFocus } from "@/components/study/NextActionCard";
import { formatMinutes, relativeTime } from "@/lib/utils";

export const metadata = { title: "Study Plan" };

export default async function StudyPage({ params, searchParams }: { params: { slug: string }; searchParams: { topic?: string; minutes?: string } }) {
  const ctx = await getCertificationContext(params.slug);
  const focus = searchParams.topic ? ctx.topics.find((t) => t.id === searchParams.topic) : undefined;
  const minutes = Number(searchParams.minutes) || ctx.settings.preferredSessionMinutes;
  const recommendedMode = ctx.phase.phase === "discovery" ? "practice" : ctx.phase.phase === "foundation" ? "mixed" : "mixed";
  const pace = ctx.daysRemaining && ctx.daysRemaining > 0 ? Math.max(20, Math.round((ctx.readiness.gapToPass * 12) / ctx.daysRemaining) * 5) : null;

  return (
    <div className="space-y-8">
      <PageHeader
        eyebrow="Adaptive study plan"
        title="What should I study next?"
        description="There is no fixed weekly plan. The engine re-ranks every topic from your mastery, accuracy, confidence, recency, exam weighting and target date each time you practise."
      />

      <TodaysFocus action={ctx.nextAction} top={ctx.recommendations[0]} certSlug={ctx.cert.slug} />

      <section>
        <SectionHeader title="Start a session" description={focus ? `Focused on ${focus.name}. The rest of the session fills from your other weaknesses.` : "Sessions are generated from your current weaknesses, never from a fixed curriculum."} />
        <Card className="p-5">
          <SessionStarter slug={ctx.cert.slug} defaultMinutes={minutes} focusTopicId={focus?.id} focusTopicName={focus?.name} recommendedMode={recommendedMode} />
        </Card>
      </section>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_340px]">
        <section>
          <SectionHeader title="Priority ranking" description="Every topic scored 0-100. Higher means study sooner." action={<Link href={`/certifications/${ctx.cert.slug}/weak-areas`} className="text-xs text-muted-foreground hover:text-foreground">Weak areas view</Link>} />
          <Card className="px-4">
            <RecommendationList recs={ctx.recommendations} certSlug={ctx.cert.slug} limit={12} />
          </Card>
        </section>

        <aside className="space-y-4">
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="flex items-center justify-between">
                Preparation phase <Badge>{ctx.phase.label}</Badge>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-2 text-sm">
              <p className="font-medium">{ctx.phase.goal}</p>
              <p className="text-muted-foreground">{ctx.phase.description}</p>
              <p className="text-2xs text-muted-foreground">
                Session mix: learn {Math.round(ctx.phase.mix.learn * 100)}% · practise {Math.round(ctx.phase.mix.practice * 100)}% · review {Math.round(ctx.phase.mix.review * 100)}% · cards {Math.round(ctx.phase.mix.flashcards * 100)}%
              </p>
            </CardContent>
          </Card>

          <Card id="target-card">
            <CardHeader className="pb-2">
              <CardTitle>Target exam date</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <TargetDateForm slug={ctx.cert.slug} certificationId={ctx.cert.id} current={ctx.userCert.targetExamDate} />
              {ctx.daysRemaining !== null ? (
                <dl className="grid grid-cols-2 gap-2 text-xs">
                  <dt className="text-muted-foreground">Days remaining</dt>
                  <dd className="hq-numeral text-right font-semibold">{ctx.daysRemaining}</dd>
                  <dt className="text-muted-foreground">Readiness gap</dt>
                  <dd className="hq-numeral text-right font-semibold">{ctx.readiness.gapToPass} pts</dd>
                  <dt className="text-muted-foreground">Suggested daily pace</dt>
                  <dd className="hq-numeral text-right font-semibold">{pace ? `${Math.min(120, pace)} min` : "—"}</dd>
                  <dt className="text-muted-foreground">Readiness target</dt>
                  <dd className="hq-numeral text-right font-semibold">{ctx.version.passingScore + 5}%</dd>
                </dl>
              ) : (
                <p className="text-xs text-muted-foreground">No date set — optimising for mastery. Add a date and the plan increases high-weight topics, mixed practice and mock exams as it approaches.</p>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <CardTitle>Recent sessions</CardTitle>
            </CardHeader>
            <CardContent>
              {ctx.sessions.length === 0 ? (
                <p className="text-sm text-muted-foreground">No sessions yet.</p>
              ) : (
                <ul className="divide-y divide-border text-sm">
                  {ctx.sessions.slice(0, 5).map((s) => (
                    <li key={s.id} className="flex items-center justify-between py-2">
                      <Link href={`/certifications/${ctx.cert.slug}/study/${s.id}`} className="hover:underline">
                        {formatMinutes(s.durationMinutes)} {s.mode}
                      </Link>
                      <span className="text-xs text-muted-foreground">{s.completedAt ? "done" : "in progress"} · {relativeTime(s.startedAt)}</span>
                    </li>
                  ))}
                </ul>
              )}
            </CardContent>
          </Card>
        </aside>
      </div>
    </div>
  );
}
