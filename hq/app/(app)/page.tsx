import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowRight, Flame, Radar } from "lucide-react";
import { getCurrentUser } from "@/modules/auth";
import { loadHome } from "@/modules/services";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { EmptyState, SectionHeader } from "@/components/ui/misc";
import { TodaysFocus } from "@/components/study/NextActionCard";
import { greeting, relativeTime } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  const home = await loadHome(user);
  const primary = home.primary;

  return (
    <div className="hq-page space-y-8">
      <header>
        <p className="hq-eyebrow">{new Date().toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long" })}</p>
        <h1 className="hq-h1 mt-1">
          {greeting()}, {home.displayName.split(" ")[0]}
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">Welcome back to Salesforce Intelligence HQ.</p>
      </header>

      {primary ? (
        <>
          <section>
            <SectionHeader title="Certification progress" />
            <Card className="p-5">
              <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div className="min-w-0">
                  <p className="hq-eyebrow">{primary.cert.name.replace("Salesforce Certified ", "")}</p>
                  <p className="mt-1 flex items-baseline gap-2">
                    <span className="hq-numeral text-3xl font-semibold">{primary.readiness.readinessScore}%</span>
                    <span className="text-sm text-muted-foreground">ready · {primary.readiness.readinessLabel}</span>
                  </p>
                  <Progress value={primary.readiness.readinessScore} className="mt-3 max-w-md" />
                  <p className="mt-2 text-xs text-muted-foreground">
                    {primary.readiness.questionsAnswered} questions · {primary.phase.label} phase
                    {primary.streakDays > 0 && (
                      <span className="ml-2 inline-flex items-center gap-1 text-warning">
                        <Flame className="h-3.5 w-3.5" /> {primary.streakDays}-day streak
                      </span>
                    )}
                  </p>
                </div>
                <Button asChild>
                  <Link href={`/certifications/${primary.cert.slug}`}>
                    Continue studying <ArrowRight />
                  </Link>
                </Button>
              </div>
            </Card>
          </section>

          <TodaysFocus action={primary.nextAction} top={primary.recommendations[0]} certSlug={primary.cert.slug} />
        </>
      ) : (
        <EmptyState title="No active certification" description="Open Certification HQ to start." action={<Button asChild><Link href="/certifications">Open Certification HQ</Link></Button>} />
      )}

      <div className="grid gap-6 lg:grid-cols-2">
        <section>
          <SectionHeader title="Recent activity" />
          <Card>
            <CardContent className="p-0">
              {home.activity.length === 0 ? (
                <p className="p-5 text-sm text-muted-foreground">No activity yet. Your first practice set will appear here.</p>
              ) : (
                <ul className="divide-y divide-border">
                  {home.activity.map((a) => (
                    <li key={a.id} className="flex items-center gap-3 px-5 py-3 text-sm">
                      <span className="min-w-0 flex-1 truncate">{a.href ? <Link href={a.href} className="hover:underline">{a.text}</Link> : a.text}</span>
                      <span className="shrink-0 text-xs text-muted-foreground">{relativeTime(a.at)}</span>
                    </li>
                  ))}
                </ul>
              )}
            </CardContent>
          </Card>
        </section>

        <section>
          <SectionHeader title="Salesforce Radar" action={<Link href="/radar" className="text-xs text-muted-foreground hover:text-foreground">Open</Link>} />
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="flex items-center gap-2">
                <Radar className="h-4 w-4 text-primary" /> Latest Salesforce updates will appear here
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground">
                Release notes, Agentforce and Service Cloud changes will be turned into what changed, why it matters, exam and consultant relevance. This becomes dynamic in a future phase.
              </p>
            </CardContent>
          </Card>
        </section>
      </div>
    </div>
  );
}
