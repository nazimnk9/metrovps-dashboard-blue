import type { Route } from "next";
import Link from "next/link";
import { Check, CircleAlert } from "lucide-react";
import { cn } from "cn";
import { T } from "@/components/i18n";
import { ColumnChart } from "@/components/shared/charts";
import { EmptyState } from "@/components/shared/empty-state";
import { Flag } from "@/components/shared/flag";
import { Meter } from "@/components/shared/meter";
import { SectionCard } from "@/components/shared/section-card";
import { Status } from "@/components/shared/status";
import { Taka } from "@/components/shared/taka";
import { Button } from "@/components/ui/button";
import { date } from "@/lib/catalog";
import type { ActivityEntry, Service } from "@/lib/types";

export interface HealthItem { label: string; note: string; good: boolean; href: Route }

const viewAll = (href: Route, label: string) => <Button asChild variant="outline" size="sm"><Link href={href}><T>{label}</T></Link></Button>;

export function FleetPanel({ services, className }: { services: Service[]; className?: string }) {
  return (
    <SectionCard title="Your servers" className={className} actions={viewAll("/servers", "View all")}>
      {services.length ? (
        <ul className="grid gap-3 md:grid-cols-2 2xl:grid-cols-3">
          {services.slice(0, 6).map((s) => (
            <li key={s.id}>
              <Link href={`/servers/${s.id}`} className="block rounded-lg border p-3 transition-colors hover:border-primary/50 hover:bg-muted/50">
                <span className="flex items-center gap-2"><Flag region={s.region} /><b className="min-w-0 flex-1 truncate text-sm">{s.hostname}</b><Status value={s.status} /></span>
                <span className="mt-1 block truncate font-mono text-xs text-muted-foreground">{s.ip} · {s.plan}</span>
                <span className="mt-3 grid grid-cols-3 gap-3">
                  {([["CPU", s.cpu.at(-1) ?? 0], ["RAM", s.ramUsed], ["Disk", s.diskUsed]] as const).map(([label, value]) => (
                    <span key={label} className="space-y-1 text-xs text-muted-foreground"><span className="flex justify-between"><T>{label}</T><b className="text-foreground tabular-nums">{value}%</b></span><Meter value={value} label={label} /></span>
                  ))}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      ) : <EmptyState><T>No servers yet.</T> <Link href="/deploy" className="font-medium text-primary"><T>Order your first one</T></Link>.</EmptyState>}
    </SectionCard>
  );
}

export function HealthPanel({ health, className }: { health: HealthItem[]; className?: string }) {
  const good = health.filter((h) => h.good).length;
  return (
    <SectionCard title="Account health" description={`${good} of ${health.length} checks complete`} className={className}>
      <Meter value={good} max={health.length} label="Account health" neutral className="mb-3 h-2" />
      <ul className="divide-y">
        {health.map((h) => (
          <li key={h.label}>
            <Link href={h.href} className="flex items-center gap-3 py-2.5 text-sm font-medium hover:text-primary">
              <span className={cn("grid size-6 place-items-center rounded-full", h.good ? "bg-success/10 text-success" : "bg-warning/10 text-warning")}>{h.good ? <Check className="size-3.5" /> : <CircleAlert className="size-3.5" />}</span>
              <span className="mr-auto"><T>{h.label}</T></span>
              <span className="text-xs text-muted-foreground"><T>{h.note}</T></span>
            </Link>
          </li>
        ))}
      </ul>
    </SectionCard>
  );
}

export function SpendPanel({ months, className }: { months: { label: string; total: number }[]; className?: string }) {
  return (
    <SectionCard title="Spending" description="Paid invoices over the last 6 months" className={className} actions={<Taka value={months.reduce((n, m) => n + m.total, 0)} className="text-lg font-bold" />}>
      <ColumnChart title="৳" height={300} data={months.map((m) => ({ label: m.label, value: m.total }))} />
    </SectionCard>
  );
}

export function RenewalsPanel({ soon, className }: { soon: Service[]; className?: string }) {
  return (
    <SectionCard title="Upcoming renewals" description="Next 30 days" className={className}>
      {soon.length ? (
        <ul className="space-y-4">
          {soon.map((s) => (
            <li key={s.id}>
              <Link href={`/servers/${s.id}`} className="flex items-center gap-3 text-sm">
                <Flag region={s.region} className="h-5 w-8" />
                <span className="min-w-0 flex-1"><b className="block truncate font-medium">{s.hostname}</b><span className="text-xs text-muted-foreground">{date(s.nextDue)}</span></span>
                <Taka value={s.price} className="font-semibold" />
              </Link>
            </li>
          ))}
        </ul>
      ) : <EmptyState><T>Nothing due soon.</T></EmptyState>}
    </SectionCard>
  );
}

export function ActivityPanel({ entries, className }: { entries: ActivityEntry[]; className?: string }) {
  return (
    <SectionCard title="Latest activity" className={className} actions={viewAll("/activity", "Full log")}>
      <ol className="space-y-4 border-l pl-4">
        {entries.map((e) => <li key={e.id} className="text-sm"><b className="block font-medium">{e.action}</b><span className="text-xs break-words text-muted-foreground">{e.detail} · {date(e.at)}</span></li>)}
      </ol>
    </SectionCard>
  );
}
