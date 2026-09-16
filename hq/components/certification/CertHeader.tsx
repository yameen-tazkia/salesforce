import Link from "next/link";
import { CalendarClock, ExternalLink } from "lucide-react";
import type { CertificationContext } from "@/modules/services";
import { CERT_TABS } from "@/lib/nav";
import { TabsNav } from "@/components/ui/tabs-nav";
import { Badge } from "@/components/ui/badge";
import { ReadinessRing } from "./ReadinessScore";
import { formatDate } from "@/lib/utils";
import { Callout } from "@/components/ui/misc";

export function CertHeader({ ctx }: { ctx: CertificationContext }) {
  const { cert, version, readiness, userCert, daysRemaining } = ctx;
  const currentVersion = ctx.versions.find((v) => v.status === "current");
  const outdated = currentVersion && currentVersion.id !== version.id;
  return (
    <div className="border-b border-border bg-card">
      <div className="hq-page pb-0 pt-5 lg:pt-6">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="min-w-0">
            <p className="hq-eyebrow">Salesforce Certified</p>
            <h1 className="mt-1 text-xl font-semibold tracking-tight sm:text-2xl">{cert.shortName}</h1>
            <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1.5 text-xs text-muted-foreground">
              <Badge variant={outdated ? "warning" : "outline"}>Exam version {version.versionName}</Badge>
              <span className="hq-numeral">{version.questionCount} questions · {version.timeLimitMinutes} min · pass {version.passingScore}%</span>
              <span className="inline-flex items-center gap-1">
                <CalendarClock className="h-3.5 w-3.5" />
                {userCert.targetExamDate ? (
                  <>
                    Target {formatDate(userCert.targetExamDate)}
                    {daysRemaining !== null && <span className="hq-numeral font-medium text-foreground">({daysRemaining} days)</span>}
                  </>
                ) : (
                  <Link href={`/certifications/${cert.slug}/study#target`} className="underline-offset-2 hover:underline">
                    Set a target date
                  </Link>
                )}
              </span>
              {cert.officialGuideUrl && (
                <a href={cert.officialGuideUrl} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 hover:text-foreground">
                  Official guide <ExternalLink className="h-3 w-3" />
                </a>
              )}
            </div>
          </div>
          <div className="flex items-center gap-4 sm:gap-6">
            <div className="text-right">
              <p className="hq-eyebrow">Readiness</p>
              <p className="text-sm font-semibold">{readiness.readinessLabel}</p>
              <p className="hq-numeral text-xs text-muted-foreground">{readiness.questionsAnswered} questions completed</p>
            </div>
            <ReadinessRing value={readiness.readinessScore} size={84} stroke={8} />
          </div>
        </div>
        {outdated && (
          <Callout tone="warning" className="mt-4">
            Your progress is attached to exam version <strong>{version.versionName}</strong>, but <strong>{currentVersion.versionName}</strong> is now current. Domains, weightings or objectives may have changed; review the Blueprint before relying on older resources.
          </Callout>
        )}
        <TabsNav items={CERT_TABS(cert.slug)} className="mt-4" />
      </div>
    </div>
  );
}
