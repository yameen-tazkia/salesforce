import { notFound, redirect } from "next/navigation";
import { getCertificationContext } from "@/lib/server/context";
import { ExamRunner } from "@/components/practice/ExamRunner";

export default async function MockExamPage({ params }: { params: { slug: string; attemptId: string } }) {
  const ctx = await getCertificationContext(params.slug);
  const attempt = ctx.attempts.find((a) => a.id === params.attemptId && a.mode === "mock_exam");
  if (!attempt) notFound();
  if (attempt.completedAt) redirect(`/certifications/${ctx.cert.slug}/mock-exams/${attempt.id}/results`);
  return <ExamRunner slug={ctx.cert.slug} attempt={attempt} questions={ctx.questions} answers={ctx.answers} domains={ctx.domains} />;
}
