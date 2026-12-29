"use client";
import { cn } from "cn";
import { useT } from "@/components/i18n";

/** Usage bar that turns to warning, then critical, as it fills. `neutral` keeps the brand colour. */
export function Meter({ value, max = 100, label, className, neutral }: { value: number; max?: number; label: string; className?: string; neutral?: boolean }) {
  const t = useT();
  const share = max ? Math.min(1, Math.max(0, value / max)) : 0;
  const tone = neutral || share < 0.75 ? "bg-primary" : share < 0.9 ? "bg-warning" : "bg-destructive";
  return (
    <span role="meter" aria-label={t(label)} aria-valuenow={value} aria-valuemin={0} aria-valuemax={max} className={cn("block h-1.5 w-full overflow-hidden rounded-full bg-muted-foreground/15", className)}>
      <span className={cn("block h-full rounded-full transition-[width] duration-500", tone)} style={{ width: `${share * 100}%` }} />
    </span>
  );
}
