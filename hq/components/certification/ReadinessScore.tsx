import { cn } from "@/lib/utils";

export function ReadinessRing({
  value,
  size = 132,
  stroke = 10,
  label,
  sublabel,
  className,
}: {
  value: number;
  size?: number;
  stroke?: number;
  label?: string;
  sublabel?: string;
  className?: string;
}) {
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const v = Math.max(0, Math.min(100, value));
  const tone = v >= 78 ? "stroke-success" : v >= 55 ? "stroke-primary" : v >= 35 ? "stroke-warning" : "stroke-danger";
  return (
    <div className={cn("relative inline-flex items-center justify-center", className)} style={{ width: size, height: size }} role="img" aria-label={`Readiness ${v}%`}>
      <svg width={size} height={size} className="-rotate-90">
        <circle cx={size / 2} cy={size / 2} r={r} strokeWidth={stroke} className="fill-none stroke-muted" />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          strokeWidth={stroke}
          strokeLinecap="round"
          className={cn("fill-none transition-[stroke-dashoffset] duration-700 ease-out", tone)}
          strokeDasharray={c}
          strokeDashoffset={c - (c * v) / 100}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="hq-numeral text-3xl font-semibold leading-none" style={{ fontSize: size / 4 }}>
          {Math.round(v)}%
        </span>
        {label && <span className="mt-1 text-2xs font-semibold uppercase tracking-wider text-muted-foreground">{label}</span>}
        {sublabel && <span className="text-2xs text-muted-foreground">{sublabel}</span>}
      </div>
    </div>
  );
}
