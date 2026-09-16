import Link from "next/link";
import { notFound } from "next/navigation";
import { getCertificationContext } from "@/lib/server/context";
import { Breadcrumbs } from "@/components/ui/misc";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { PracticeRunner } from "@/components/practice/PracticeRunner";

export default async function AttemptPage({ params, searchParams }: { params: { slug: string; attemptId: string }; searchParams: { session?: string; item?: string; done?: string } }) {
  const ctx = await getCertificationContext(params.slug);
  const attempt = ctx.attempts.find((a) => a.id === params.attemptId);
  if (!attempt || attempt.mode === "mock_exam") notFound();
  const base = `/certifications/${ctx.cert.slug}`;
  const saved = ctx.savedItems.filter((s) => s.itemType === "question").map((s) => s.itemId);

  if (attempt.completedAt && attempt.summary) {
    const s = attempt.summary;
    const answers = ctx.answers.filter((a) => a.attemptId === attempt.id);
    return (
      <div className="mx-auto max-w-3xl">
        <Breadcrumbs items={[{ label: ctx.cert.shortName, href: base }, { label: "Practice", href: `${base}/practice` }, { label: "Result" }]} />
        <Card className="p-6">
          <p className="hq-eyebrow">Practice complete</p>
          <p className="mt-2 flex items-baseline gap-2">
            <span className="hq-numeral text-4xl font-semibold">{s.score}%</span>
            <span className="text-sm text-muted-foreground">
              {s.correct} of {s.total} correct
            </span>
          </p>
          <ul className="mt-5 divide-y divide-border">
            {attempt.questionIds.map((qid, i) => {
              const q = ctx.questions.find((x) => x.id === qid);
              const a = answers.find((x) => x.questionId === qid);
              if (!q) return null;
              return (
                <li key={qid} className="flex items-center gap-3 py-2.5 text-sm">
                  <span className={`h-2 w-2 shrink-0 rounded-full ${a?.isCorrect ? "bg-success" : a ? "bg-danger" : "bg-muted-foreground/40"}`} />
                  <span className="hq-numeral w-5 text-xs text-muted-foreground">{i + 1}</span>
                  <Link href={`${base}/topics/${q.topicId}`} className="min-w-0 flex-1 truncate hover:underline">
                    {q.question}
                  </Link>
                  <span className="text-xs text-muted-foreground">{ctx.topics.find((t) => t.id === q.topicId)?.name}</span>
                </li>
              );
            })}
          </ul>
          <div className="mt-5 flex flex-wrap gap-2">
            <Button asChild>
              <Link href={base}>See updated readiness</Link>
            </Button>
            <Button asChild variant="outline">
              <Link href={`${base}/practice`}>Practise again</Link>
            </Button>
          </div>
        </Card>
      </div>
    );
  }

  return (
    <div>
      <Breadcrumbs items={[{ label: ctx.cert.shortName, href: base }, { label: "Practice", href: `${base}/practice` }, { label: "Questions" }]} />
      <PracticeRunner
        slug={ctx.cert.slug}
        attempt={attempt}
        questions={ctx.questions}
        answers={ctx.answers}
        domains={ctx.domains}
        topics={ctx.topics}
        savedQuestionIds={saved}
        sessionId={searchParams.session ?? null}
        sessionItemId={searchParams.item ?? null}
      />
    </div>
  );
}
