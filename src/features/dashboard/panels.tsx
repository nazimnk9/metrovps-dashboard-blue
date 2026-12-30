import type { Route } from "next";
import Link from "next/link";
import { ArrowRight, Check, CircleAlert } from "lucide-react";
import { cn } from "cn";
import { T } from "@/components/i18n";
import { TradingChart } from "@/components/shared/trading-chart";
import { EmptyState } from "@/components/shared/empty-state";
import { Flag } from "@/components/shared/flag";
import { Meter } from "@/components/shared/meter";
import { Ring } from "@/components/shared/ring";
import { SectionCard } from "@/components/shared/section-card";
import { Status } from "@/components/shared/status";
import { Taka } from "@/components/shared/taka";
import { Button } from "@/components/ui/button";
import { fromValues } from "@/lib/candles";
import { date } from "@/lib/catalog";
import type { ActivityEntry, Service } from "@/lib/types";

export interface HealthItem { label: string; note: string; good: boolean; href: Route }

const viewAll = (href: Route, label: string) => <Button asChild variant="outline" size="sm"><Link href={href}><T>{label}</T><ArrowRight /></Link></Button>;

/** Servers as platforms on a departures list: one row each, with their three loads. */
export function FleetPanel({ services, className }: { services: Service[]; className?: string }) {
  return (
    <SectionCard title="Your servers" className={className} actions={viewAll("/servers", "View all")}>
      {services.length ? (
        <ul className="space-y-2">
          {services.slice(0, 6).map((s, i) => (
            <li key={s.id}>
              <Link href={`/servers/${s.id}`} className="group grid items-center gap-x-5 gap-y-3 rounded-2xl border bg-background/60 p-3 transition-all hover:translate-x-1 hover:border-primary/50 hover:bg-accent md:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)_auto]">
                <span className="flex min-w-0 items-center gap-3">
                  <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-ink font-mono text-sm font-bold text-primary">{String(i + 1).padStart(2, "0")}</span>
                  <span className="min-w-0">
                    <b className="flex items-center gap-2 text-sm"><span className="truncate">{s.hostname}</span><Flag region={s.region} className="h-3 w-5" /></b>
                    <span className="block truncate font-mono text-xs text-muted-foreground">{s.ip} · {s.plan}</span>
                  </span>
                </span>
                <span className="grid grid-cols-3 gap-4">
                  {([["CPU", s.cpu.at(-1) ?? 0], ["RAM", s.ramUsed], ["Disk", s.diskUsed]] as const).map(([label, value]) => (
                    <span key={label} className="space-y-1.5 text-[11px] font-bold text-muted-foreground"><span className="flex justify-between"><T>{label}</T><span className="font-mono text-foreground">{value}%</span></span><Meter value={value} label={label} /></span>
                  ))}
                </span>
                <span className="md:w-24 md:text-right"><Status value={s.status} /></span>
              </Link>
            </li>
          ))}
        </ul>
      ) : <EmptyState><T>No servers yet.</T> <Link href="/deploy" className="font-bold text-primary"><T>Order your first one</T></Link>.</EmptyState>}
    </SectionCard>
  );
}

export function HealthPanel({ health, className }: { health: HealthItem[]; className?: string }) {
  const good = health.filter((h) => h.good).length;
  return (
    <SectionCard title="Account health" description={`${good} of ${health.length} checks complete`} className={className}>
      <div className="mb-4 flex justify-center"><Ring value={good} max={health.length} label="Complete" text={`${good}/${health.length}`} size={132} neutral /></div>
      <ul className="space-y-1.5">
        {health.map((h) => (
          <li key={h.label}>
            <Link href={h.href} className="group flex items-center gap-3 rounded-2xl px-2 py-2 text-sm font-semibold transition-colors hover:bg-accent">
              <span className={cn("grid size-7 place-items-center rounded-full", h.good ? "bg-success/15 text-success" : "bg-warning/15 text-warning")}>{h.good ? <Check className="size-4" /> : <CircleAlert className="size-4" />}</span>
              <span className="mr-auto"><T>{h.label}</T></span>
              <span className="text-xs text-muted-foreground"><T>{h.note}</T></span>
              <ArrowRight aria-hidden className="size-4 text-muted-foreground transition-transform group-hover:translate-x-1" />
            </Link>
          </li>
        ))}
      </ul>
    </SectionCard>
  );
}

export function SpendPanel({ months, className }: { months: { label: string; total: number }[]; className?: string }) {
  return (
    <SectionCard title="Spending" description="Paid invoices over the last 6 months" className={className} actions={<Taka value={months.reduce((n, m) => n + m.total, 0)} className="font-mono text-xl font-bold" />}>
      <TradingChart title="Spending" unit="৳" kinds={["area", "bars", "line"]} height={260} data={fromValues(months.map((m) => m.total), (i) => months[i]!.label)} />
    </SectionCard>
  );
}

/** Each renewal is a ticket with a tear-off price stub. */
export function RenewalsPanel({ soon, className }: { soon: Service[]; className?: string }) {
  return (
    <SectionCard title="Upcoming renewals" description="Next 30 days" className={className}>
      {soon.length ? (
        <ul className="space-y-3">
          {soon.map((s) => (
            <li key={s.id}>
              <Link href={`/servers/${s.id}`} className="flex items-stretch overflow-hidden rounded-2xl border bg-background/60 text-sm transition-all hover:-translate-y-0.5 hover:shadow-soft">
                <span aria-hidden className="w-2 bg-primary" />
                <span className="min-w-0 flex-1 px-3 py-3"><b className="block truncate">{s.hostname}</b><span className="text-xs text-muted-foreground">{date(s.nextDue)}</span></span>
                <span className="grid place-items-center border-l-2 border-dashed px-4"><Taka value={s.price} className="font-mono font-bold" /></span>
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
      <ol className="grid gap-x-3 gap-y-4 sm:grid-cols-[repeat(auto-fit,minmax(11rem,1fr))]">
        {entries.map((e) => (
          <li key={e.id} className="relative pt-6 text-sm">
            <span aria-hidden className="absolute top-[7px] right-[-0.75rem] left-0 h-1 bg-primary/25 max-sm:hidden" />
            <span aria-hidden className="absolute top-0 left-0 size-[18px] rounded-full border-4 border-primary bg-card" />
            <span className="eyebrow block">{date(e.at)}</span>
            <b className="mt-1 block">{e.action}</b>
            <span className="text-xs break-words text-muted-foreground">{e.detail}</span>
          </li>
        ))}
      </ol>
    </SectionCard>
  );
}
