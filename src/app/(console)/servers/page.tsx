import type { Metadata } from "next";
import Link from "next/link";
import { Activity, CalendarClock, CreditCard, Download, PlusCircle, Server } from "lucide-react";
import { T } from "@/components/i18n";
import { DataTable } from "@/components/shared/data-table";
import { Flag } from "@/components/shared/flag";
import { Meter } from "@/components/shared/meter";
import { PageHeader } from "@/components/shared/page-header";
import { SectionCard } from "@/components/shared/section-card";
import { StatGrid } from "@/components/shared/stat-grid";
import { Status } from "@/components/shared/status";
import { Taka } from "@/components/shared/taka";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { bulkPower } from "@/features/platform/actions";
import { date, money } from "@/lib/catalog";
import type { Service } from "@/lib/types";
import { loadAccount } from "@/server/account";

export const metadata: Metadata = { title: "Servers" };

const perMonth = (s: Service) => (s.cycle === "monthly" ? s.price : s.cycle === "yearly" ? s.price / 12 : s.price * 730);

export default async function Page() {
  const { services } = (await loadAccount()).data;
  const running = services.filter((s) => s.status === "running").length;
  const next = [...services].sort((a, b) => a.nextDue.localeCompare(b.nextDue))[0];

  return (
    <>
      <PageHeader title="Servers" description="Select several servers to start, stop or reboot them together.">
        <Button asChild variant="outline"><a href="/api/export/services"><Download /><T>Export CSV</T></a></Button>
        <Button asChild><Link href="/deploy"><PlusCircle /><T>Order server</T></Link></Button>
      </PageHeader>
      <StatGrid items={[
        { label: "Total servers", value: services.length, icon: Server },
        { label: "Running now", value: running, icon: Activity, tone: "success" },
        { label: "Est. monthly", value: <Taka value={Math.round(services.reduce((n, s) => n + perMonth(s), 0))} />, icon: CreditCard },
        { label: "Next renewal", value: <span className="text-lg">{next ? date(next.nextDue) : "—"}</span>, icon: CalendarClock },
      ]} />
      <SectionCard>
        <DataTable name="servers" view="cards" empty="No servers yet. Order your first one."
          bulk={{ action: bulkPower, options: [{ value: "start", label: "Start" }, { value: "reboot", label: "Reboot" }, { value: "stop", label: "Stop" }] }}
          columns={["Server", "IP address", "Load", "Price", "Next due", "Status"]}
          rows={services.map((s) => ({
            key: s.id, tag: s.status, search: `${s.plan} ${s.hostname} ${s.ip} ${s.os} ${s.tags?.join(" ") ?? ""}`,
            details: [["IP address", s.ip], ["Region", s.region], ["Processor", s.processor], ["Operating system", s.os], ["Plan", s.plan], ["Billing", `${money(s.price)} ${s.cycle}`], ["Next due", date(s.nextDue)], ["Memory", `${s.ramUsed}%`], ["Disk", `${s.diskUsed}%`], ["Snapshots", s.snapshots.length], ["Tags", s.tags?.join(", ") || "—"], ["Notes", s.note || "—"], ["Server ID", s.id]],
            sort: [s.hostname, s.ip, s.cpu.at(-1) ?? 0, s.price, s.nextDue, s.status],
            cells: [
              <Link key="h" href={`/servers/${s.id}`} className="flex items-center gap-3">
                <Flag region={s.region} className="h-5 w-8" />
                <span>
                  <b className="block font-medium hover:text-primary">{s.hostname}</b>
                  <span className="text-xs text-muted-foreground">{s.plan} · {s.os}</span>
                  {s.tags?.map((t) => <Badge key={t} variant="secondary" className="ml-1.5">{t}</Badge>)}
                </span>
              </Link>,
              <span key="i" className="font-mono text-xs">{s.ip}</span>,
              <span key="c" className="flex items-center gap-2"><Meter value={s.cpu.at(-1) ?? 0} label="CPU" className="w-20" /><span className="text-xs tabular-nums">{s.cpu.at(-1)}%</span></span>,
              <span key="p"><Taka value={s.price} /><span className="block text-xs text-muted-foreground capitalize">{s.cycle}</span></span>,
              date(s.nextDue),
              <span key="s" className="flex gap-1.5"><Status value={s.suspended ? "suspended" : s.status} />{s.locked && <Status value="locked" />}{s.rescue && <Status value="rescue" />}</span>,
            ],
          }))} />
      </SectionCard>
    </>
  );
}
