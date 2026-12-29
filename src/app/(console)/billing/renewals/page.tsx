import type { Metadata, Route } from "next";
import Link from "next/link";
import { CalendarDays, CalendarRange, Clock, Repeat } from "lucide-react";
import { T } from "@/components/i18n";
import { ActionForm } from "@/components/shared/action-form";
import { DataTable } from "@/components/shared/data-table";
import { PageHeader } from "@/components/shared/page-header";
import { SectionCard } from "@/components/shared/section-card";
import { StatGrid } from "@/components/shared/stat-grid";
import { Taka } from "@/components/shared/taka";
import { Button } from "@/components/ui/button";
import { setDomainAutoRenew } from "@/features/platform/actions";
import { setCancellation } from "@/features/resources/actions";
import { date, DOMAIN_PRICE, EXTRA_IP_PRICE, VOLUME_PRICE_PER_GB } from "@/lib/catalog";
import { dueWithin } from "@/lib/format";
import { resourceKind } from "@/lib/resources";
import { loadAccount } from "@/server/account";

export const metadata: Metadata = { title: "Renewals" };

interface Line { key: string; name: string; type: string; price: number; per: string; monthly: number; due?: string; href: Route; action?: React.ReactNode }

export default async function Page() {
  const { data } = await loadAccount();
  const link = (href: Route) => <Button asChild variant="outline" size="sm"><Link href={href}><T>Manage</T></Link></Button>;
  const lines: Line[] = [
    ...data.services.map((s): Line => ({
      key: s.id, name: s.hostname, type: "Server", price: s.price, per: s.cycle, due: s.nextDue, href: `/servers/${s.id}` as Route,
      monthly: s.cancelAtEnd ? 0 : s.cycle === "yearly" ? s.price / 12 : s.cycle === "hourly" ? s.price * 720 : s.price,
      action: <ActionForm key={String(s.cancelAtEnd)} action={setCancellation} hidden={{ id: s.id, cancel: String(!s.cancelAtEnd) }} small variant="ghost" submit={s.cancelAtEnd ? "Keep" : "Cancel at period end"} confirm={s.cancelAtEnd ? undefined : `Schedule ${s.hostname} for cancellation?`} />,
    })),
    ...data.domains.map((d): Line => ({
      key: d.name, name: d.name, type: "Domain", price: DOMAIN_PRICE, per: "yearly", due: d.nextDue, href: "/domains", monthly: d.autoRenew ? DOMAIN_PRICE / 12 : 0,
      action: <ActionForm key={String(d.autoRenew)} action={setDomainAutoRenew} hidden={{ name: d.name, on: String(!d.autoRenew) }} small variant="ghost" submit={d.autoRenew ? "Turn auto-renew off" : "Turn auto-renew on"} />,
    })),
    ...data.volumes.map((v): Line => ({ key: v.id, name: v.name, type: "Volume", price: v.sizeGb * VOLUME_PRICE_PER_GB, per: "monthly", monthly: v.sizeGb * VOLUME_PRICE_PER_GB, href: "/volumes" })),
    ...data.ips.filter((i) => i.extra).map((i): Line => ({ key: i.address, name: i.address, type: "Extra IP", price: EXTRA_IP_PRICE, per: "monthly", monthly: EXTRA_IP_PRICE, href: "/ips" })),
    ...data.resources.flatMap((r): Line[] => {
      const spec = resourceKind(r.kind);
      const price = spec?.price?.(r.props) ?? 0;
      return price ? [{ key: r.id, name: r.name, type: spec!.title, price, per: "monthly", monthly: price, href: `/cloud/${r.kind}` as Route }] : [];
    }),
  ];
  const monthly = Math.round(lines.reduce((n, l) => n + l.monthly, 0));
  const soon = lines.filter((l) => l.due && l.monthly && dueWithin(l.due, 30)).length;

  return (
    <>
      <PageHeader title="Renewals" description="Every recurring charge in one place. The totals are estimates." />
      <StatGrid items={[
        { label: "Per month", value: <Taka value={monthly} />, icon: CalendarDays },
        { label: "Per year", value: <Taka value={monthly * 12} />, icon: CalendarRange },
        { label: "Due within 30 days", value: soon, icon: Clock, tone: soon ? "warning" : undefined },
        { label: "Recurring items", value: lines.length, icon: Repeat },
      ]} />
      <SectionCard>
        <DataTable name="renewals" empty="Nothing recurring yet." columns={["Item", "Type", "Price", "Billed", "Next due", "Actions"]} rows={lines.map((l) => ({
          key: l.key, search: `${l.name} ${l.type} ${l.per}`, sort: [l.name, l.type, l.price, l.per, l.due ?? "", ""],
          cells: [<b key="n" className="font-medium">{l.name}</b>, l.type, <Taka key="p" value={l.price} />, <span key="b" className="capitalize">{l.per}</span>, l.due ? date(l.due) : "—", <span key="a" className="flex gap-2">{l.action ?? link(l.href)}</span>],
        }))} />
      </SectionCard>
    </>
  );
}
