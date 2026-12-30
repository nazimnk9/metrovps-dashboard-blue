import { cn } from "cn";
import { T } from "@/components/i18n";

const GROUPS: [string, string[]][] = [
  ["bg-success/12 text-success", ["running", "active", "paid", "answered", "credit", "attached", "enabled", "operational", "ok", "allow", "resolved", "verified"]],
  ["bg-destructive/12 text-destructive", ["stopped", "suspended", "redemption", "expired", "unpaid", "debit", "on hold", "firing", "deny", "outage"]],
  ["bg-warning/14 text-warning", ["pending", "pre-order", "invited", "degraded", "rescue", "expiring", "grace", "maintenance", "off"]],
  ["bg-primary/12 text-primary", ["customer reply", "in progress", "available", "default", "locked"]],
];
const TONES: Record<string, string> = Object.fromEntries(GROUPS.flatMap(([tone, names]) => names.map((n) => [n, tone])));
/** States that are happening right now get a beacon. */
const LIVE = new Set(["running", "firing", "in progress"]);

/** Signal lamp for any record state. */
export function Status({ value }: { value: string }) {
  return (
    <span className={cn("inline-flex w-fit shrink-0 items-center gap-1.5 rounded-lg py-1 pr-2.5 pl-2 text-[11px] leading-none font-bold tracking-wide whitespace-nowrap uppercase", TONES[value] ?? "bg-muted text-muted-foreground")}>
      <span aria-hidden className="relative flex size-2">
        {LIVE.has(value) && <span className="absolute inline-flex size-full animate-ping rounded-full bg-current opacity-60" />}
        <span className="relative inline-flex size-2 rounded-full bg-current" />
      </span>
      <T>{value === "running" ? "Active" : value}</T>
    </span>
  );
}
