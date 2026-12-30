import { cn } from "cn";
import { T } from "@/components/i18n";
import { Badge } from "@/components/ui/badge";

const GROUPS: [string, string[]][] = [
  ["border-success/30 bg-success/10 text-success", ["running", "active", "paid", "answered", "credit", "attached", "enabled", "operational", "ok", "allow", "resolved", "verified"]],
  ["border-destructive/30 bg-destructive/10 text-destructive", ["stopped", "suspended", "redemption", "expired", "unpaid", "debit", "on hold", "firing", "deny", "outage"]],
  ["border-warning/30 bg-warning/10 text-warning", ["pending", "pre-order", "invited", "degraded", "rescue", "expiring", "grace", "maintenance", "off"]],
  ["border-primary/30 bg-primary/10 text-primary", ["customer reply", "in progress", "available", "default", "locked"]],
];
const TONES: Record<string, string> = Object.fromEntries(GROUPS.flatMap(([tone, names]) => names.map((n) => [n, tone])));

/** Coloured badge for any record state. */
export function Status({ value }: { value: string }) {
  return (
    <Badge variant="outline" className={cn("gap-1.5 capitalize", TONES[value] ?? "text-muted-foreground")}>
      <span aria-hidden className="size-1.5 rounded-full bg-current" />
      <T>{value === "running" ? "Active" : value}</T>
    </Badge>
  );
}
