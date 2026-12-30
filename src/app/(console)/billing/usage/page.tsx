import type { Metadata } from "next";
import { CalendarDays, CalendarRange, Gauge, Wallet } from "lucide-react";
import { T } from "@/components/i18n";
import { ActionForm } from "@/components/shared/action-form";
import { Meter } from "@/components/shared/meter";
import { Paged } from "@/components/shared/paged";
import { PageHeader } from "@/components/shared/page-header";
import { SectionCard } from "@/components/shared/section-card";
import { StatGrid } from "@/components/shared/stat-grid";
import { Taka } from "@/components/shared/taka";
import { setBudget } from "@/features/platform/actions";
import { EXTRA_IP_PRICE, money, VOLUME_PRICE_PER_GB } from "@/lib/catalog";
import { resourceKind } from "@/lib/resources";
import { loadAccount } from "@/server/account";

export const metadata: Metadata = { title: "Usage & Budget" };

export default async function Page() {
  const { services, volumes, ips, budget, resources } = (await loadAccount()).data;
  const lines = [
    ...services.map((s) => ({ label: s.hostname, kind: "Server", cost: Math.round(s.cycle === "monthly" ? s.price : s.cycle === "yearly" ? s.price / 12 : s.price * 730) })),
    ...volumes.map((v) => ({ label: v.name, kind: "Volume", cost: v.sizeGb * VOLUME_PRICE_PER_GB })),
    ...ips.filter((i) => i.extra).map((i) => ({ label: i.address, kind: "Extra IP", cost: EXTRA_IP_PRICE })),
    ...resources.filter((r) => r.status === "active").map((r) => ({ label: r.name, kind: resourceKind(r.kind)?.title ?? r.kind, cost: resourceKind(r.kind)?.price?.(r.props) ?? 0 })).filter((l) => l.cost > 0),
  ].sort((a, b) => b.cost - a.cost);
  const total = lines.reduce((n, l) => n + l.cost, 0);
  const used = budget ? Math.round((total / budget) * 100) : 0;
  return (
    <>
      <PageHeader title="Usage and budget" description="Estimated monthly cost of everything that is running." />
      <StatGrid items={[
        { label: "Estimated month", value: <Taka value={total} />, icon: CalendarDays },
        { label: "Estimated year", value: <Taka value={total * 12} />, icon: CalendarRange },
        { label: "Budget", value: <Taka value={budget} />, icon: Wallet },
        { label: "Budget used", value: budget ? `${used}%` : "—", icon: Gauge, tone: used > 100 ? "danger" : "warning", note: used > 100 ? `Over by ${money(total - budget)}` : undefined },
      ]} />
      <div className="grid items-start gap-4 lg:grid-cols-[minmax(0,1fr)_22rem]">
        <SectionCard title="Cost by resource">
          <Paged className="tile-list">
            {lines.map((l) => (
              <li key={`${l.kind}-${l.label}`} className="space-y-2">
                <p className="flex justify-between gap-3 text-sm"><span className="min-w-0 truncate"><b className="font-medium">{l.label}</b> <span className="text-muted-foreground">· <T>{l.kind}</T></span></span><Taka value={l.cost} className="font-mono font-bold" /></p>
                <Meter value={l.cost} max={lines[0]!.cost} label={l.label} neutral />
              </li>
            ))}
          </Paged>
        </SectionCard>
        <SectionCard title="Monthly budget">
          <ActionForm key={budget} action={setBudget} submit="Save budget" fields={[{ name: "budget", type: "number", label: "Budget (BDT)", value: String(budget), wide: true }]} />
        </SectionCard>
      </div>
    </>
  );
}
