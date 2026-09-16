import Link from "next/link";
import { getCertificationContext } from "@/lib/server/context";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Callout, PageHeader } from "@/components/ui/misc";
import { TopicRow } from "@/components/certification/TopicRow";
import { formatDate, pct } from "@/lib/utils";

export const metadata = { title: "Exam Blueprint" };

export default async function BlueprintPage({ params }: { params: { slug: string } }) {
  const ctx = await getCertificationContext(params.slug);
  const base = `/certifications/${ctx.cert.slug}`;
  const derived = ctx.objectives.some((o) => o.source === "derived");
  return (
    <div>
      <PageHeader
        eyebrow={`Exam version ${ctx.version.versionName} · ${ctx.version.release}`}
        title="Exam blueprint"
        description={`${ctx.domains.length} domains · ${ctx.objectives.length} objectives · ${ctx.topics.length} topics. ${ctx.version.questionCount} scored questions (up to ${ctx.version.unscoredQuestionCount} unscored), ${ctx.version.timeLimitMinutes} minutes, ${ctx.version.passingScore}% to pass.${ctx.cert.prerequisite ? ` Prerequisite: ${ctx.cert.prerequisite}.` : ""}`}
      />
      {derived && (
        <Callout tone="warning" className="mb-6" title="Objectives are derived, not verified">
          Domain names and weightings were entered from the exam guide. Objective and topic wording is derived from the domain structure and has not yet been verified against the{" "}
          {ctx.cert.officialGuideUrl ? (
            <a href={ctx.cert.officialGuideUrl} target="_blank" rel="noreferrer" className="underline">
              official exam guide
            </a>
          ) : (
            "official exam guide"
          )}
          . Last verified: {ctx.version.lastVerifiedAt ? formatDate(ctx.version.lastVerifiedAt) : "never"}.
        </Callout>
      )}

      <div className="mb-6 overflow-hidden rounded-lg border border-border bg-card">
        <div className="flex h-3 w-full">
          {ctx.domains.map((d, i) => (
            <div key={d.id} title={`${d.name} ${d.weight}%`} style={{ width: `${d.weight}%`, background: `hsl(var(--series-${(i % 6) + 1}))` }} />
          ))}
        </div>
        <ul className="flex flex-wrap gap-x-4 gap-y-1 px-4 py-2 text-2xs text-muted-foreground">
          {ctx.domains.map((d, i) => (
            <li key={d.id} className="flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-sm" style={{ background: `hsl(var(--series-${(i % 6) + 1}))` }} />
              {d.name} <span className="hq-numeral font-medium text-foreground">{d.weight}%</span>
            </li>
          ))}
        </ul>
      </div>

      <div className="space-y-4">
        {ctx.domains.map((d) => {
          const dm = ctx.domainMastery.find((m) => m.examDomainId === d.id);
          const objectives = ctx.objectives.filter((o) => o.examDomainId === d.id);
          const resources = ctx.resources.filter((r) => r.domainId === d.id).length;
          return (
            <Card key={d.id} id={d.slug} className="p-5">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <Badge>{d.weight}%</Badge>
                    <h2 className="text-base font-semibold">
                      <Link href={`${base}/domains/${d.id}`} className="hover:underline">
                        {d.name}
                      </Link>
                    </h2>
                  </div>
                  <p className="mt-1 text-sm text-muted-foreground">{d.description}</p>
                </div>
                <dl className="grid shrink-0 grid-cols-4 gap-4 text-xs sm:text-right">
                  <div>
                    <dt className="text-muted-foreground">Mastery</dt>
                    <dd className="hq-numeral font-semibold">{dm?.masteryScore ?? 0}%</dd>
                  </div>
                  <div>
                    <dt className="text-muted-foreground">Accuracy</dt>
                    <dd className="hq-numeral font-semibold">{pct(dm?.accuracy)}</dd>
                  </div>
                  <div>
                    <dt className="text-muted-foreground">Questions</dt>
                    <dd className="hq-numeral font-semibold">{dm?.questionsAttempted ?? 0}</dd>
                  </div>
                  <div>
                    <dt className="text-muted-foreground">Resources</dt>
                    <dd className="hq-numeral font-semibold">{resources}</dd>
                  </div>
                </dl>
              </div>
              <Progress value={dm?.masteryScore ?? 0} className="mt-3" size="sm" />
              <div className="mt-4 space-y-4">
                {objectives.map((o) => {
                  const topics = ctx.topics.filter((t) => t.examObjectiveId === o.id);
                  return (
                    <div key={o.id} className="rounded-md border border-border">
                      <div className="flex items-start gap-2 border-b border-border bg-muted/40 px-4 py-2.5">
                        <div className="min-w-0 flex-1">
                          <p className="text-sm font-medium">{o.name}</p>
                          <p className="text-xs text-muted-foreground">{o.description}</p>
                        </div>
                        <Badge variant={o.source === "official" ? "success" : "warning"}>{o.source}</Badge>
                      </div>
                      <div className="divide-y divide-border px-4">
                        {topics.map((t) => (
                          <TopicRow key={t.id} topic={t} mastery={ctx.mastery.find((m) => m.topicId === t.id)} href={`${base}/topics/${t.id}`} />
                        ))}
                      </div>
                    </div>
                  );
                })}
              </div>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
