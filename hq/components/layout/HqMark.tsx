import { cn } from "@/lib/utils";

/** Brand mark: a hexagonal node with an inner signal, in the accent colour. */
export function HqMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" className={cn("shrink-0", className)} aria-hidden fill="none">
      <path d="M16 2.5 27.7 9.25v13.5L16 29.5 4.3 22.75V9.25L16 2.5Z" className="fill-primary" />
      <path d="M16 2.5 27.7 9.25v13.5L16 29.5 4.3 22.75V9.25L16 2.5Z" stroke="white" strokeOpacity=".18" />
      <path d="M10.5 19.5 14 12l2.5 5 2-3 3 5.5" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
