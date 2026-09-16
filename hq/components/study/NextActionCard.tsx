import Link from "next/link";
import { ArrowRight, Sparkles } from "lucide-react";
import type { NextAction, TopicRecommendation } from "@/modules/engine";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";

/** TODAY'S FOCUS — the single most important card in the product. */
export function TodaysFocus({ action, top, certSlug, className }: { action: NextAction; top: TopicRecommendation | undefined; certSlug: string; className?: string }) {
  return (
    <Card className={cn("relative overflow-hidden p-5 sm:p-6", className)}>
      <div className="absolute inset-y-0 left-0 w-1 bg-primary" aria-hidden />
      <div className="flex items-center gap-2">
        <Sparkles className="h-4 w-4 text-primary" />
        <p className="hq-eyebrow text-primary">Today&apos;s focus</p>
      </div>
      <h2 className="mt-2 text-lg font-semibold tracking-tight sm:text-xl">{action.headline}</h2>
      <p className="mt-1.5 max-w-2xl text-sm text-muted-foreground">{action.detail}</p>
      {top && (
        <dl className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
          <div>
            <dt className="hq-eyebrow">Topic</dt>
            <dd className="mt-0.5 truncate text-sm font-medium">
              <Link href={`/certifications/${certSlug}/topics/${top.topicId}`} className="hover:underline">
                {top.topicName}
              </Link>
            </dd>
          </div>
          <div>
            <dt className="hq-eyebrow">Mastery</dt>
            <dd className="hq-numeral mt-0.5 text-sm font-medium">{top.mastery}%</dd>
          </div>
          <div>
            <dt className="hq-eyebrow">Exam weighting</dt>
            <dd className="hq-numeral mt-0.5 text-sm font-medium">
              {top.domainWeight}% <span className="text-muted-foreground">· {top.domainName}</span>
            </dd>
          </div>
          <div>
            <dt className="hq-eyebrow">Recommended</dt>
            <dd className="hq-numeral mt-0.5 text-sm font-medium">{top.recommendedDuration} min</dd>
          </div>
        </dl>
      )}
      {top && (
        <p className="mt-3 text-xs text-muted-foreground">
          <span className="font-semibold text-foreground">Why:</span> {top.reasons.join(" · ")}
        </p>
      )}
      <div className="mt-5 flex flex-wrap gap-2">
        <Button asChild size="lg">
          <Link href={action.cta.href}>
            {action.cta.label} <ArrowRight />
          </Link>
        </Button>
        <Button asChild variant="outline" size="lg">
          <Link href={`/certifications/${certSlug}/study`}>Choose a session</Link>
        </Button>
      </div>
    </Card>
  );
}
