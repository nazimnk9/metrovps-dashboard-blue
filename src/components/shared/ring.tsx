import { cn } from "cn";
import { T } from "@/components/i18n";

/** Circular gauge: how full one allowance or resource is. */
export function Ring({ value, max = 100, label, text, size = 96, className, neutral }: { value: number; max?: number; label: string; text?: string; size?: number; className?: string; neutral?: boolean }) {
  const share = max ? Math.min(1, Math.max(0, value / max)) : 0;
  const tone = neutral || share < 0.75 ? "text-primary" : share < 0.9 ? "text-warning" : "text-destructive";
  return (
    <span className={cn("inline-flex flex-col items-center gap-2", className)}>
      <span role="meter" aria-label={label} aria-valuenow={value} aria-valuemin={0} aria-valuemax={max} className="relative grid place-items-center" style={{ width: size, height: size }}>
        <svg aria-hidden viewBox="0 0 40 40" className="absolute inset-0 -rotate-90">
          <circle cx="20" cy="20" r="17" fill="none" strokeWidth="4" className="stroke-muted-foreground/15" />
          {share > 0 && <circle cx="20" cy="20" r="17" fill="none" strokeWidth="4" strokeLinecap="round" pathLength={100} strokeDasharray={`${share * 100} 100`} className={cn("stroke-current transition-all duration-700", tone)} />}
        </svg>
        <b className="font-mono text-sm tabular-nums">{text ?? `${Math.round(share * 100)}%`}</b>
      </span>
      <span className="max-w-32 text-center text-xs font-medium text-muted-foreground"><T>{label}</T></span>
    </span>
  );
}
