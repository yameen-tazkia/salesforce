import Link from "next/link";
import type { TopicRecommendation } from "@/modules/engine";
import { ACTIVITY_LABELS } from "@/modules/engine";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { cn } from "@/lib/utils";

export function RecommendationList({ recs, certSlug, limit = 6, className }: { recs: TopicRecommendation[]; certSlug: string; limit?: number; className?: string }) {
  return (
    <ol className={cn("divide-y divide-border", className)}>
      {recs.slice(0, limit).map((r, i) => (
        <li key={r.topicId} className="flex items-center gap-3 py-3">
          <span className="hq-numeral w-5 text-right text-xs text-muted-foreground">{i + 1}</span>
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
              <Link href={`/certifications/${certSlug}/topics/${r.topicId}`} className="text-sm font-medium hover:underline">
                {r.topicName}
              </Link>
              <span className="text-xs text-muted-foreground">{r.domainName} · {r.domainWeight}%</span>
            </div>
            <p className="mt-0.5 truncate text-xs text-muted-foreground">{r.reason}</p>
          </div>
          <div className="hidden w-24 sm:block">
            <Progress value={r.mastery} size="sm" aria-label="mastery" />
          </div>
          <Badge variant={r.priorityScore >= 60 ? "danger" : r.priorityScore >= 40 ? "warning" : "neutral"} className="hq-numeral w-12 justify-center">
            {r.priorityScore}
          </Badge>
          <span className="hidden w-28 text-right text-xs text-muted-foreground md:inline">
            {ACTIVITY_LABELS[r.recommendedActivity]} · {r.recommendedDuration}m
          </span>
        </li>
      ))}
    </ol>
  );
}
