import Link from "next/link";
import { getCertificationContext } from "@/lib/server/context";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { PageHeader, SectionHeader } from "@/components/ui/misc";
import { StartPracticeButton } from "@/components/practice/StartPracticeButton";
import { Badge } from "@/components/ui/badge";
import { pct, relativeTime } from "@/lib/utils";

export const metadata = { title: "Practice" };

export default async function PracticePage({ params, searchParams }: { params: { slug: string }; searchParams: { mode?: string; topic?: string } }) {
  const ctx = await getCertificationContext(params.slug);
  const base = `/certifications/${ctx.cert.slug}`;
  const topic = searchParams.topic ? ctx.topics.find((t) => t.id === searchParams.topic) : undefined;
  const latest = new Map<string, boolean>();
  for (const a of [...ctx.answers].sort((x, y) => x.answeredAt.localeCompare(y.answeredAt))) latest.set(a.questionId, a.isCorrect);
  const incorrectCount = [...latest.values()].filter((c) => !c).length;
  const unseen = ctx.questions.filter((q) => !latest.has(q.id)).length;
  const top = ctx.recommendations[0];
  const recent = ctx.attempts.filter((a) => a.mode !== "mock_exam").slice(0, 6);

  return (
    <div className="space-y-8">
      <PageHeader
        eyebrow="Practice engine"
        title="Scenario-based practice"
        description={`${ctx.questions.length} original questions across ${ctx.domains.length} domains · ${unseen} unseen · ${incorrectCount} to review. Questions are selected by weakness, exam weighting, recency, confidence, difficulty and exposure.`}
      />

      {searchParams.mode === "baseline" && (
        <Card className="border-primary/40 p-5">
          <p className="hq-eyebrow text-primary">Recommended</p>
          <h2 className="mt-1 text-base font-semibold">Baseline assessment</h2>
          <p className="mt-1 text-sm text-muted-foreground">Ten questions spread across all eight domains by exam weighting. Gives the engine a first reading of your strengths and gaps.</p>
          <div className="mt-4">
            <StartPracticeButton slug={ctx.cert.slug} options={{ mode: "baseline", count: 10 }} label="Start baseline (10 questions)" />
          </div>
        </Card>
      )}

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <Card className="flex flex-col p-5">
          <Badge className="w-fit">Adaptive</Badge>
          <h3 className="mt-3 text-sm font-semibold">Next best questions</h3>
          <p className="mt-1 flex-1 text-xs text-muted-foreground">{top ? `Weighted towards ${top.topicName} and your other weak, high-weight topics.` : "Mixed set across the blueprint."}</p>
          <div className="mt-4">
            <StartPracticeButton slug={ctx.cert.slug} options={{ mode: "adaptive", count: 10 }} label="Start 10 questions" />
          </div>
        </Card>
        <Card className="flex flex-col p-5">
          <Badge variant="neutral" className="w-fit">Baseline</Badge>
          <h3 className="mt-3 text-sm font-semibold">Assess all domains</h3>
          <p className="mt-1 flex-1 text-xs text-muted-foreground">One pass across every domain, distributed by weighting. Best when starting or after a break.</p>
          <div className="mt-4">
            <StartPracticeButton slug={ctx.cert.slug} options={{ mode: "baseline", count: 16 }} label="Start 16 questions" variant="outline" />
          </div>
        </Card>
        <Card className="flex flex-col p-5">
          <Badge variant="warning" className="w-fit">Review</Badge>
          <h3 className="mt-3 text-sm font-semibold">Retry what you missed</h3>
          <p className="mt-1 flex-1 text-xs text-muted-foreground">{incorrectCount > 0 ? `${incorrectCount} question${incorrectCount === 1 ? "" : "s"} currently marked incorrect.` : "Nothing to review yet — every question you have seen is currently correct."}</p>
          <div className="mt-4">
            <StartPracticeButton slug={ctx.cert.slug} options={{ mode: "review", topicId: topic?.id, count: 10 }} label="Review mistakes" variant="outline" />
          </div>
        </Card>
        <Card className="flex flex-col p-5">
          <Badge variant="info" className="w-fit">Focused</Badge>
          <h3 className="mt-3 text-sm font-semibold">{topic ? topic.name : "One topic"}</h3>
          <p className="mt-1 flex-1 text-xs text-muted-foreground">{topic ? `Only ${topic.name} questions.` : "Pick a topic from the Blueprint or Weak Areas to practise it alone."}</p>
          <div className="mt-4">
            {topic ? (
              <StartPracticeButton slug={ctx.cert.slug} options={{ mode: "topic", topicId: topic.id, count: 8 }} label={`Practise ${topic.name}`} variant="outline" />
            ) : (
              <Link href={`${base}/weak-areas`} className="text-sm font-medium text-primary hover:underline">
                Choose from weak areas
              </Link>
            )}
          </div>
        </Card>
      </div>

      <section>
        <SectionHeader title="Recent practice" />
        <Card>
          <CardContent className="p-0">
            {recent.length === 0 ? (
              <p className="p-5 text-sm text-muted-foreground">No practice yet.</p>
            ) : (
              <ul className="divide-y divide-border">
                {recent.map((a) => {
                  const answers = ctx.answers.filter((x) => x.attemptId === a.id);
                  const correct = answers.filter((x) => x.isCorrect).length;
                  return (
                    <li key={a.id} className="flex items-center gap-3 px-5 py-3 text-sm">
                      <Link href={`${base}/practice/${a.id}`} className="min-w-0 flex-1 truncate font-medium hover:underline">
                        {a.mode === "session" ? "Session practice" : "Practice"} · {a.questionIds.length} questions
                      </Link>
                      <span className="hq-numeral text-xs text-muted-foreground">
                        {correct}/{answers.length} correct{answers.length ? ` · ${pct((correct / answers.length) * 100)}` : ""}
                      </span>
                      <span className="text-xs text-muted-foreground">{a.completedAt ? "done" : "in progress"} · {relativeTime(a.startedAt)}</span>
                    </li>
                  );
                })}
              </ul>
            )}
          </CardContent>
        </Card>
      </section>

      <Card>
        <CardHeader className="pb-2">
          <CardTitle>About these questions</CardTitle>
        </CardHeader>
        <CardContent className="text-sm text-muted-foreground">
          All questions are original, written from the exam objectives and Salesforce product behaviour, with an exam perspective and a consultant perspective for every answer. They are not real Salesforce exam questions and no exam dumps or copyrighted question banks are used.
        </CardContent>
      </Card>
    </div>
  );
}
