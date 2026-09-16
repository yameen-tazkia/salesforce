import Link from "next/link";
import type { Topic, UserTopicMastery } from "@/modules/core/types";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { cn, pct, relativeTime } from "@/lib/utils";

export function TopicRow({
  topic,
  mastery,
  href,
  priority,
  trailing,
  className,
}: {
  topic: Topic;
  mastery: UserTopicMastery | undefined;
  href: string;
  priority?: number;
  trailing?: React.ReactNode;
  className?: string;
}) {
  const m = mastery?.masteryScore ?? 0;
  const untouched = !mastery || (mastery.questionsAttempted === 0 && mastery.studyTimeMinutes === 0);
  return (
    <div className={cn("flex items-center gap-4 py-3", className)}>
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-2">
          <Link href={href} className="truncate text-sm font-medium hover:underline">
            {topic.name}
          </Link>
          {untouched && <Badge variant="neutral">Not started</Badge>}
          {priority !== undefined && priority >= 60 && <Badge variant="danger">Priority</Badge>}
        </div>
        <p className="mt-0.5 truncate text-xs text-muted-foreground">
          {mastery?.questionsAttempted ?? 0} questions · {pct(mastery?.accuracy)} accuracy · {relativeTime(mastery?.lastPracticedAt ?? mastery?.lastStudiedAt)}
        </p>
      </div>
      <div className="hidden w-40 sm:block">
        <Progress value={m} size="sm" aria-label={`${topic.name} mastery`} />
      </div>
      <span className="hq-numeral w-12 text-right text-sm font-semibold">{Math.round(m)}%</span>
      {trailing}
    </div>
  );
}
