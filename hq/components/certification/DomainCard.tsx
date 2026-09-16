import Link from "next/link";
import { ChevronRight } from "lucide-react";
import type { ExamDomain, UserDomainMastery } from "@/modules/core/types";
import { Card } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { pct, relativeTime } from "@/lib/utils";

export function DomainCard({ domain, mastery, href }: { domain: ExamDomain; mastery: UserDomainMastery | undefined; href: string }) {
  const m = mastery?.masteryScore ?? 0;
  return (
    <Link href={href} className="group block focus-visible:outline-none">
      <Card className="h-full p-4 transition-all group-hover:border-border-strong group-hover:shadow-raised group-focus-visible:ring-2 group-focus-visible:ring-ring">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <p className="hq-eyebrow">{domain.weight}% of exam</p>
            <h3 className="mt-1 truncate text-sm font-semibold">{domain.name}</h3>
          </div>
          <ChevronRight className="mt-1 h-4 w-4 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-0.5" />
        </div>
        <div className="mt-4 flex items-end justify-between">
          <span className="hq-numeral text-2xl font-semibold">{Math.round(m)}%</span>
          <span className="text-2xs text-muted-foreground">mastery</span>
        </div>
        <Progress value={m} className="mt-2" size="sm" />
        <dl className="mt-3 grid grid-cols-3 gap-2 text-2xs text-muted-foreground">
          <div>
            <dt>Questions</dt>
            <dd className="hq-numeral font-medium text-foreground">{mastery?.questionsAttempted ?? 0}</dd>
          </div>
          <div>
            <dt>Accuracy</dt>
            <dd className="hq-numeral font-medium text-foreground">{pct(mastery?.accuracy)}</dd>
          </div>
          <div>
            <dt>Confidence</dt>
            <dd className="hq-numeral font-medium text-foreground">{mastery?.confidence != null ? `${mastery.confidence.toFixed(1)} / 5` : "—"}</dd>
          </div>
        </dl>
        <p className="mt-3 text-2xs text-muted-foreground">
          {mastery?.topicsCovered ?? 0}/{mastery?.topicsTotal ?? 0} topics touched · Last practised {relativeTime(mastery?.lastPracticedAt).toLowerCase()}
        </p>
      </Card>
    </Link>
  );
}
