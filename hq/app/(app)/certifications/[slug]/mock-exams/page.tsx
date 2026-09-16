import Link from "next/link";
import { getCertificationContext } from "@/lib/server/context";
import { Card, CardContent } from "@/components/ui/card";
import { Callout, PageHeader, SectionHeader } from "@/components/ui/misc";
import { StartMockButton } from "@/components/practice/StartMockButton";
import { allocateByWeight } from "@/modules/engine";
import { formatMinutes, relativeTime } from "@/lib/utils";

export const metadata = { title: "Mock Exams" };

export default async function MockExamsPage({ params }: { params: { slug: string } }) {
  const ctx = await getCertificationContext(params.slug);
  const base = `/certifications/${ctx.cert.slug}`;
  const mocks = ctx.attempts.filter((a) => a.mode === "mock_exam");
  const inProgress = mocks.find((a) => !a.completedAt);
  const alloc = allocateByWeight(ctx.domains, ctx.version.questionCount);
  const shortfall = Math.max(0, ctx.version.questionCount - ctx.questions.length);

  return (
    <div className="space-y-8">
      <PageHeader
        eyebrow="Practice simulation"
        title="Mock exams"
        description={`Full simulation: ${ctx.version.questionCount} questions in ${ctx.version.timeLimitMinutes} minutes, distributed across domains by exam weighting. Unanswered questions score as incorrect.`}
        actions={inProgress ? <Link href={`${base}/mock-exams/${inProgress.id}`} className="text-sm font-medium text-primary hover:underline">Resume exam in progress</Link> : <StartMockButton slug={ctx.cert.slug} />}
      />

      <Callout tone="neutral" title="This is a practice simulation">
        Scores here are not Salesforce exam results and do not predict a pass. They measure your performance on original practice questions under exam-like timing.
      </Callout>
      {shortfall > 0 && (
        <Callout tone="warning" title={`Question bank has ${ctx.questions.length} questions`}>
          The blueprint asks for {ctx.version.questionCount}; the simulation will use every available question ({shortfall} short) and keep domain proportions as close as possible. Add questions to the bank to reach full length.
        </Callout>
      )}

      <section>
        <SectionHeader title="Blueprint distribution" description="How a full-length simulation allocates questions." />
        <Card>
          <CardContent className="grid grid-cols-2 gap-x-6 gap-y-2 p-5 text-sm sm:grid-cols-4">
            {ctx.domains.map((d) => (
              <div key={d.id} className="flex items-center justify-between">
                <span className="truncate text-muted-foreground">{d.name}</span>
                <span className="hq-numeral font-semibold">{alloc.get(d.id)}</span>
              </div>
            ))}
          </CardContent>
        </Card>
      </section>

      <section>
        <SectionHeader title="Your simulations" />
        <Card>
          <CardContent className="p-0">
            {mocks.length === 0 ? (
              <p className="p-5 text-sm text-muted-foreground">No simulations yet. The engine recommends your first one once coverage is broad, or earlier if your exam date is near.</p>
            ) : (
              <ul className="divide-y divide-border">
                {mocks.map((a) => (
                  <li key={a.id} className="flex items-center gap-3 px-5 py-3 text-sm">
                    <Link href={a.completedAt ? `${base}/mock-exams/${a.id}/results` : `${base}/mock-exams/${a.id}`} className="min-w-0 flex-1 truncate font-medium hover:underline">
                      {a.completedAt ? "Completed simulation" : "In progress"} · {a.questionIds.length} questions
                    </Link>
                    {a.summary && (
                      <span className={`hq-numeral font-semibold ${a.summary.score >= ctx.version.passingScore ? "text-success" : "text-danger"}`}>
                        {a.summary.score}%
                      </span>
                    )}
                    {a.summary && <span className="hq-numeral text-xs text-muted-foreground">{formatMinutes(Math.round(a.summary.durationSeconds / 60))}</span>}
                    <span className="text-xs text-muted-foreground">{relativeTime(a.startedAt)}</span>
                  </li>
                ))}
              </ul>
            )}
          </CardContent>
        </Card>
      </section>
    </div>
  );
}
