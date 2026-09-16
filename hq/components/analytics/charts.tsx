import { cn } from "@/lib/utils";

/** Dependency-free SVG charts. Series colours come from design tokens. */

export function TrendChart({
  points,
  className,
  height = 140,
  target,
  label,
}: {
  points: { x: string; y: number }[];
  className?: string;
  height?: number;
  target?: number;
  label?: string;
}) {
  const w = 600;
  const h = height;
  const pad = { l: 28, r: 8, t: 8, b: 22 };
  const iw = w - pad.l - pad.r;
  const ih = h - pad.t - pad.b;
  const n = points.length;
  const xs = (i: number) => pad.l + (n <= 1 ? iw / 2 : (i / (n - 1)) * iw);
  const ys = (v: number) => pad.t + ih - (Math.max(0, Math.min(100, v)) / 100) * ih;
  const path = points.map((p, i) => `${i === 0 ? "M" : "L"}${xs(i).toFixed(1)},${ys(p.y).toFixed(1)}`).join(" ");
  const area = n > 0 ? `${path} L${xs(n - 1).toFixed(1)},${(pad.t + ih).toFixed(1)} L${xs(0).toFixed(1)},${(pad.t + ih).toFixed(1)} Z` : "";
  return (
    <svg viewBox={`0 0 ${w} ${h}`} className={cn("w-full", className)} role="img" aria-label={label ?? "Trend"}>
      {[0, 25, 50, 75, 100].map((g) => (
        <g key={g}>
          <line x1={pad.l} x2={w - pad.r} y1={ys(g)} y2={ys(g)} className="stroke-border" strokeWidth={1} />
          <text x={pad.l - 6} y={ys(g) + 3} textAnchor="end" className="fill-muted-foreground text-[9px]">
            {g}
          </text>
        </g>
      ))}
      {target !== undefined && (
        <g>
          <line x1={pad.l} x2={w - pad.r} y1={ys(target)} y2={ys(target)} className="stroke-success" strokeDasharray="4 4" strokeWidth={1.2} />
          <text x={w - pad.r} y={ys(target) - 3} textAnchor="end" className="fill-success text-[9px] font-semibold">
            pass {target}%
          </text>
        </g>
      )}
      {n > 0 && (
        <>
          <path d={area} className="fill-primary/10" />
          <path d={path} className="fill-none stroke-primary" strokeWidth={2} strokeLinejoin="round" strokeLinecap="round" />
          {points.map((p, i) => (
            <circle key={i} cx={xs(i)} cy={ys(p.y)} r={2.5} className="fill-primary" />
          ))}
        </>
      )}
      {n === 0 && (
        <text x={w / 2} y={h / 2} textAnchor="middle" className="fill-muted-foreground text-[11px]">
          Readiness trend appears after your first practice
        </text>
      )}
      {n > 0 && (
        <>
          <text x={xs(0)} y={h - 6} textAnchor="start" className="fill-muted-foreground text-[9px]">
            {points[0].x}
          </text>
          {n > 1 && (
            <text x={xs(n - 1)} y={h - 6} textAnchor="end" className="fill-muted-foreground text-[9px]">
              {points[n - 1].x}
            </text>
          )}
        </>
      )}
    </svg>
  );
}

export function HBars({ rows, className, max = 100, valueLabel }: { rows: { label: string; value: number; hint?: string; tone?: "auto" | "primary" }[]; className?: string; max?: number; valueLabel?: (v: number) => string }) {
  return (
    <ul className={cn("space-y-2.5", className)}>
      {rows.map((r) => {
        const v = Math.max(0, Math.min(max, r.value));
        const tone = r.tone === "primary" ? "bg-primary" : v >= 75 ? "bg-success" : v >= 55 ? "bg-primary" : v >= 35 ? "bg-warning" : "bg-danger";
        return (
          <li key={r.label}>
            <div className="mb-1 flex items-center justify-between gap-2 text-xs">
              <span className="truncate">{r.label}</span>
              <span className="hq-numeral shrink-0 text-muted-foreground">
                {valueLabel ? valueLabel(r.value) : `${Math.round(r.value)}%`}
                {r.hint && <span className="ml-1">· {r.hint}</span>}
              </span>
            </div>
            <div className="h-1.5 w-full overflow-hidden rounded-full bg-muted">
              <div className={cn("h-full rounded-full", tone)} style={{ width: `${(v / max) * 100}%` }} />
            </div>
          </li>
        );
      })}
    </ul>
  );
}

export function CalibrationBars({ levels }: { levels: { confidence: number; label: string; answered: number; accuracy: number | null }[] }) {
  return (
    <div className="grid grid-cols-5 gap-2">
      {levels.map((l) => {
        const expected = ((l.confidence - 1) / 4) * 80 + 20;
        const acc = l.accuracy ?? 0;
        return (
          <div key={l.confidence} className="text-center">
            <div className="relative mx-auto h-24 w-6 overflow-hidden rounded bg-muted">
              <div className="absolute bottom-0 w-full rounded bg-primary/30" style={{ height: `${expected}%` }} title={`Expected ${Math.round(expected)}%`} />
              {l.answered > 0 && <div className="absolute bottom-0 w-full rounded bg-primary" style={{ height: `${acc}%` }} title={`Actual ${acc}%`} />}
            </div>
            <p className="hq-numeral mt-1 text-xs font-semibold">{l.answered > 0 ? `${acc}%` : "—"}</p>
            <p className="text-2xs text-muted-foreground">{l.label}</p>
            <p className="hq-numeral text-2xs text-muted-foreground">n={l.answered}</p>
          </div>
        );
      })}
    </div>
  );
}
