import { Progress } from "@/components/ui/progress";
import { cn } from "@/lib/utils";

export function MasteryBar({ value, label, className, size = "md", showValue = true }: { value: number; label?: string; className?: string; size?: "sm" | "md"; showValue?: boolean }) {
  return (
    <div className={cn("min-w-0", className)}>
      {(label || showValue) && (
        <div className="mb-1 flex items-center justify-between gap-2 text-xs">
          {label && <span className="truncate text-muted-foreground">{label}</span>}
          {showValue && <span className="hq-numeral font-medium">{Math.round(value)}%</span>}
        </div>
      )}
      <Progress value={value} size={size} aria-label={label ? `${label} mastery` : "Mastery"} />
    </div>
  );
}
