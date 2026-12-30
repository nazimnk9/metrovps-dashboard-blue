import type { LucideIcon } from "lucide-react";
import { cn } from "cn";
import { T } from "@/components/i18n";

export interface Stat { label: string; value: React.ReactNode; icon: LucideIcon; note?: React.ReactNode; tone?: "success" | "warning" | "danger" }

const TONE = { success: "bg-success", warning: "bg-warning", danger: "bg-destructive" };

/** Key figures on one departure board: ink background, one lit column per figure. */
export function StatGrid({ items }: { items: Stat[] }) {
  return (
    <dl className="mb-6 grid animate-rise grid-cols-[repeat(auto-fit,minmax(min(100%,11rem),1fr))] gap-px overflow-hidden rounded-3xl border bg-input shadow-soft [animation-delay:80ms]">
      {items.map(({ label, value, icon: Icon, note, tone }) => (
        <div key={label} className="group relative bg-ink px-5 py-4 text-ink-foreground transition-colors hover:bg-ink-2">
          <span aria-hidden className={cn("absolute inset-x-5 top-0 h-[3px] rounded-b-full opacity-70 transition-all group-hover:inset-x-0 group-hover:opacity-100", tone ? TONE[tone] : "bg-primary")} />
          <dt className="flex items-center justify-between gap-2 text-[11px] font-bold tracking-[0.14em] text-muted-foreground uppercase">
            <span className="truncate"><T>{label}</T></span>
            <Icon aria-hidden className="size-4 shrink-0 transition-transform group-hover:scale-125" />
          </dt>
          <dd className="mt-2 font-mono text-2xl font-bold tracking-tight tabular-nums">{value}</dd>
          {note && <dd className="mt-1 flex items-center gap-1.5 text-xs text-muted-foreground">{tone && <span aria-hidden className={cn("size-1.5 rounded-full", TONE[tone])} />}<span><T>{note}</T></span></dd>}
        </div>
      ))}
    </dl>
  );
}
