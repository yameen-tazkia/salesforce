import Link from "next/link";
import { notFound } from "next/navigation";
import { getCertificationContext } from "@/lib/server/context";
import { analyzeCalibration, recommendTopics } from "@/modules/engine";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Breadcrumbs, Callout, PageHeader, Stat } from "@/components/ui/misc";
import { HBars, CalibrationBars } from "@/components/analytics/charts";
import { Explanation } from "@/components/practice/QuestionCard";
import { formatMinutes } from "@/lib/utils";

export default async function MockResultsPage({ params }: { params: { slug: string; attemptId: string } }) {
  const ctx = await getCertificationContext(params.slug);
  const attempt = ctx.attempts.find((a) => a.id === params.attemptId && a.mode === "mock_exam");
  if (!attempt || !attempt.summary) notFound();
  const base = `/certifications/${ctx.cert.slug}`;
  const s = attempt.summary;
  const answers = ctx.answers.filter((a) => a.attemptId === attempt.id);
  const passed = s.score >= ctx.version.passingScore;
  const calibration = analyzeCalibration(answers);
  const secondsPerQuestion = s.answered ? Math.round(s.durationSeconds / s.answered) : 0;

  // Weak topics from this attempt.
  const byTopic = new Map<string, { correct: number; total: number }>();
  for (const qid of attempt.questionIds) {
    const q = ctx.questions.find((x) => x.id === qid);
    if (!q) continue;
    const t = byTopic.get(q.topicId) ?? { correct: 0, total: 0 };
    t.total += 1;
    if (answers.find((a) => a.questionId === qid)?.isCorrect) t.correct += 1;
    byTopic.set(q.topicId, t);
  }
  const weakTopics = [...byTopic.entries()]
    .map(([topicId, v]) => ({ topicId, name: ctx.topics.find((t) => t.id === topicId)?.name ?? topicId, ...v, pct: Math.round((v.correct / v.total) * 100) }))
    .filter((t) => t.pct < 70)
    .sort((a, b) => a.pct - b.pct)
    .slice(0, 6);
  const recs = recommendTopics({ topics: ctx.topics, domains: ctx.domains, mastery: ctx.mastery, answers: ctx.answers, targetExamDate: ctx.userCert.targetExamDate, now: ctx.now }).slice(0, 4);

  return (
    <div className="space-y-6">
      <Breadcrumbs items={[{ label: ctx.cert.shortName, href: base }, { label: "Mock Exams", href: `${base}/mock-exams` }, { label: "Results" }]} />
      <PageHeader eyebrow="Practice simulation · not an official result" title="Simulation results" />

      <div className="grid gap-4 lg:grid-cols-[320px_minmax(0,1fr)]">
        <Card className="p-6">
          <p className="hq-eyebrow">Score</p>
          <p className={`hq-numeral mt-1 text-5xl font-semibold ${passed ? "text-success" : "text-danger"}`}>{s.score}%</p>
          <p className="mt-1 text-sm text-muted-foreground">
            {s.correct} of {s.total} correct · pass mark {ctx.version.passingScore}%
          </p>
          <Badge variant={passed ? "success" : "danger"} className="mt-3">
            {passed ? "Above pass mark" : `${ctx.version.passingScore - s.score} points below pass mark`}
          </Badge>
          <dl className="mt-5 grid grid-cols-2 gap-4">
            <Stat label="Answered" value={`${s.answered}/${s.total}`} />
            <Stat label="Time" value={s.durationSeconds < 60 ? `${s.durationSeconds}s` : formatMinutes(Math.round(s.durationSeconds / 60))} hint={`${secondsPerQuestion}s per question`} />
            <Stat label="Accuracy" value={s.answered ? `${Math.round((s.correct / s.answered) * 100)}%` : "—"} hint="of answered" />
            <Stat label="Flagged" value={attempt.flaggedQuestionIds.length} />
          </dl>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle>Domain performance</CardTitle>
          </CardHeader>
          <CardContent>
            <HBars
              rows={ctx.domains.map((d) => {
                const b = s.domainBreakdown.find((x) => x.domainId === d.id);
                return { label: `${d.name} (${d.weight}%)`, value: b && b.total ? (b.correct / b.total) * 100 : 0, hint: b ? `${b.correct}/${b.total}` : "0/0" };
              })}
            />
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle>Confidence analysis</CardTitle>
          </CardHeader>
          <CardContent>
            <CalibrationBars levels={calibration.levels} />
            <p className="mt-3 text-xs text-muted-foreground">{calibration.message}</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle>Weak topics in this exam</CardTitle>
          </CardHeader>
          <CardContent>
            {weakTopics.length === 0 ? (
              <p className="text-sm text-muted-foreground">No topic scored below 70%.</p>
            ) : (
              <ul className="space-y-2 text-sm">
                {weakTopics.map((t) => (
                  <li key={t.topicId} className="flex items-center justify-between gap-2">
                    <Link href={`${base}/topics/${t.topicId}`} className="truncate hover:underline">
                      {t.name}
                    </Link>
                    <span className="hq-numeral text-xs text-muted-foreground">
                      {t.correct}/{t.total}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle>Recommended revision</CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="space-y-2 text-sm">
              {recs.map((r) => (
                <li key={r.topicId}>
                  <Link href={`${base}/topics/${r.topicId}`} className="font-medium hover:underline">
                    {r.topicName}
                  </Link>
                  <p className="text-xs text-muted-foreground">{r.reason}</p>
                </li>
              ))}
            </ul>
            <Button asChild className="mt-4 w-full">
              <Link href={`${base}/study`}>Plan a revision session</Link>
            </Button>
          </CardContent>
        </Card>
      </div>

      <section>
        <h2 className="hq-h2 mb-3">Question review</h2>
        <Callout tone="neutral" className="mb-3">Every question with its explanation, exam perspective and consultant perspective. Unanswered questions are marked as skipped.</Callout>
        <div className="space-y-3">
          {attempt.questionIds.map((qid, i) => {
            const q = ctx.questions.find((x) => x.id === qid);
            const a = answers.find((x) => x.questionId === qid);
            if (!q) return null;
            const tone = a?.isCorrect ? "success" : a ? "danger" : "neutral";
            return (
              <details key={qid} className="group rounded-lg border border-border bg-card">
                <summary className="flex cursor-pointer items-center gap-3 px-4 py-3 text-sm">
                  <Badge variant={tone}>{a?.isCorrect ? "Correct" : a ? "Incorrect" : "Skipped"}</Badge>
                  <span className="hq-numeral text-xs text-muted-foreground">{i + 1}</span>
                  <span className="min-w-0 flex-1 truncate font-medium">{q.question}</span>
                  <span className="hidden text-xs text-muted-foreground sm:inline">{ctx.topics.find((t) => t.id === q.topicId)?.name}</span>
                </summary>
                <div className="border-t border-border px-4 py-4">
                  <p className="text-sm text-muted-foreground">{q.scenario}</p>
                  <ul className="mt-3 space-y-1 text-sm">
                    {q.options.map((o) => (
                      <li key={o.id} className={q.correctOptionIds.includes(o.id) ? "font-medium text-success" : a?.selectedOptionIds.includes(o.id) ? "text-danger" : ""}>
                        <span className="uppercase">{o.id}.</span> {o.text}
                      </li>
                    ))}
                  </ul>
                  <div className="mt-4">
                    <Explanation question={q} selected={a?.selectedOptionIds ?? []} />
                  </div>
                </div>
              </details>
            );
          })}
        </div>
      </section>
    </div>
  );
}
