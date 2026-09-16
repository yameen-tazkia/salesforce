import Link from "next/link";
import { ArrowRight, Lock } from "lucide-react";
import type { Certification, UserCertification } from "@/modules/core/types";
import type { CertificationContext } from "@/modules/services";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { formatMinutes, pct, relativeTime } from "@/lib/utils";

const STATUS_LABEL: Record<UserCertification["status"], string> = {
  not_started: "Not started",
  in_progress: "In progress",
  passed: "Passed",
  paused: "Paused",
};

export function CertificationCard({ cert, userCert, ctx }: { cert: Certification; userCert: UserCertification | null; ctx: CertificationContext | null }) {
  if (cert.status !== "active" || !ctx) {
    return (
      <Card className="flex h-full flex-col justify-between border-dashed p-5">
        <div>
          <div className="flex items-center justify-between">
            <Badge variant="neutral">Coming soon</Badge>
            <Lock className="h-4 w-4 text-muted-foreground" />
          </div>
          <h3 className="mt-3 text-sm font-semibold">{cert.shortName}</h3>
          <p className="mt-1 text-xs text-muted-foreground">{cert.description}</p>
        </div>
        <p className="mt-4 text-2xs text-muted-foreground">Add a blueprint (exam version, domains, objectives, topics) to activate.</p>
      </Card>
    );
  }
  const r = ctx.readiness;
  const status = userCert?.status ?? "in_progress";
  return (
    <Card className="flex h-full flex-col p-5">
      <div className="flex items-start justify-between gap-3">
        <div>
          <Badge variant={status === "passed" ? "success" : "default"}>{STATUS_LABEL[status]}</Badge>
          <h3 className="mt-3 text-base font-semibold tracking-tight">{cert.shortName}</h3>
          <p className="mt-0.5 text-xs text-muted-foreground">{ctx.version.versionName} · pass mark {ctx.version.passingScore}%</p>
        </div>
        <div className="text-right">
          <p className="hq-numeral text-3xl font-semibold leading-none">{r.readinessScore}%</p>
          <p className="mt-1 text-2xs font-semibold uppercase tracking-wider text-muted-foreground">{r.readinessLabel}</p>
        </div>
      </div>
      <Progress value={r.readinessScore} className="mt-4" />
      <dl className="mt-4 grid grid-cols-2 gap-x-4 gap-y-3 text-xs sm:grid-cols-4">
        <div>
          <dt className="text-muted-foreground">Questions</dt>
          <dd className="hq-numeral font-semibold">{r.questionsAnswered}</dd>
        </div>
        <div>
          <dt className="text-muted-foreground">Accuracy</dt>
          <dd className="hq-numeral font-semibold">{pct(r.accuracy)}</dd>
        </div>
        <div>
          <dt className="text-muted-foreground">Study time</dt>
          <dd className="hq-numeral font-semibold">{formatMinutes(ctx.totalStudyMinutes + r.questionsAnswered * 2)}</dd>
        </div>
        <div>
          <dt className="text-muted-foreground">Last studied</dt>
          <dd className="font-semibold">{relativeTime(ctx.lastActivityAt)}</dd>
        </div>
      </dl>
      <div className="mt-4 rounded-md border border-border bg-muted/50 px-3 py-2.5">
        <p className="hq-eyebrow">Next recommended action</p>
        <p className="mt-0.5 text-sm font-medium">{ctx.nextAction.headline}</p>
      </div>
      <div className="mt-4 flex items-center gap-2">
        <Button asChild>
          <Link href={`/certifications/${cert.slug}`}>
            Open certification <ArrowRight />
          </Link>
        </Button>
        <Button asChild variant="outline">
          <Link href={ctx.nextAction.cta.href}>{ctx.nextAction.cta.label}</Link>
        </Button>
      </div>
    </Card>
  );
}
