"use client";
import { cn } from "cn";
import { useT } from "@/components/i18n";

/** Ticked usage bar that turns to warning, then critical, as it fills. `neutral` keeps the line colour. */
export function Meter({ value, max = 100, label, className, neutral }: { value: number; max?: number; label: string; className?: string; neutral?: boolean }) {
  const t = useT();
  const share = max ? Math.min(1, Math.max(0, value / max)) : 0;
  const tone = neutral || share < 0.75 ? "bg-primary" : share < 0.9 ? "bg-warning" : "bg-destructive";
  return (
    <span role="meter" aria-label={t(label)} aria-valuenow={value} aria-valuemin={0} aria-valuemax={max} className={cn("meter-ticks relative block h-2 w-full overflow-hidden rounded-sm bg-muted-foreground/20", className)}>
      <span className={cn("block h-full transition-[width] duration-700", tone)} style={{ width: `${share * 100}%` }} />
    </span>
  );
}
