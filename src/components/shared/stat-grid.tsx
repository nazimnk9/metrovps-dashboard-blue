import type { LucideIcon } from "lucide-react";
import { cn } from "cn";
import { T } from "@/components/i18n";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export interface Stat { label: string; value: React.ReactNode; icon: LucideIcon; note?: React.ReactNode; tone?: "success" | "warning" | "danger" }

const TONE = { success: "text-success", warning: "text-warning", danger: "text-destructive" };

/** Row of key figures. */
export function StatGrid({ items }: { items: Stat[] }) {
  return (
    <div className="mb-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {items.map(({ label, value, icon: Icon, note, tone }) => (
        <Card key={label} className="gap-2">
          <CardHeader className="flex items-center justify-between gap-2">
            <CardTitle className="text-sm font-medium"><T>{label}</T></CardTitle>
            <Icon aria-hidden className={cn("size-4 text-muted-foreground", tone && TONE[tone])} />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold tabular-nums">{value}</div>
            {note && <p className="mt-1 text-xs text-muted-foreground"><T>{note}</T></p>}
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
