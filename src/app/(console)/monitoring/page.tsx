import type { Metadata } from "next";
import Link from "next/link";
import { Ring } from "@/components/shared/ring";
import { PlusCircle } from "lucide-react";
import { T } from "@/components/i18n";
import { ActionForm } from "@/components/shared/action-form";
import { TradingChart } from "@/components/shared/trading-chart";
import { EmptyState } from "@/components/shared/empty-state";
import { FormSheet } from "@/components/shared/form-sheet";
import { Paged } from "@/components/shared/paged";
import { PageHeader } from "@/components/shared/page-header";
import { SectionCard } from "@/components/shared/section-card";
import { Status } from "@/components/shared/status";
import { addAlertRule, removeAlertRule } from "@/features/platform/actions";
import { fromValues } from "@/lib/candles";
import { PLANS } from "@/lib/catalog";
import { loadAccount } from "@/server/account";

export const metadata: Metadata = { title: "Monitoring" };

const Change = ({ by }: { by: number }) => (
  <span className={`text-xs font-bold ${by > 0 ? "text-success" : by < 0 ? "text-destructive" : "text-muted-foreground"}`}>{by > 0 ? "▲" : by < 0 ? "▼" : "●"} {Math.abs(by)}%</span>
);

export default async function Page() {
  const { services, alertRules } = (await loadAccount()).data;
  return (
    <>
      <PageHeader title="Monitoring" description="Live load per server and the alerts watching it.">
        {services.length > 0 && (
          <FormSheet label="New alert rule" icon={<PlusCircle />}>
            <ActionForm action={addAlertRule} submit="Add rule" fields={[
              { name: "serviceId", type: "select", label: "Server", options: services.map((s) => ({ value: s.id, label: s.hostname })), wide: true },
              { name: "metric", type: "select", label: "Metric", options: [{ value: "cpu", label: "CPU" }, { value: "ram", label: "Memory" }, { value: "disk", label: "Disk" }] },
              { name: "threshold", type: "number", label: "Alert at or above (%)", value: "80" },
            ]} />
          </FormSheet>
        )}
      </PageHeader>
      <div className="mb-5">
        <Paged as="div" size={6} className="grid gap-4 md:grid-cols-2 2xl:grid-cols-3">
        {services.map((s) => (
          <SectionCard key={s.id} title={<Link href={`/servers/${s.id}`} className="hover:text-primary">{s.hostname}</Link>} actions={<Status value={s.status} />}>
            <p className="mb-2 flex items-baseline gap-2 font-mono tabular-nums">
              <span className="eyebrow">CPU</span>
              <b className="text-2xl">{s.cpu.at(-1) ?? 0}%</b>
              <Change by={(s.cpu.at(-1) ?? 0) - (s.cpu.at(-2) ?? s.cpu.at(-1) ?? 0)} />
            </p>
            <TradingChart compact kinds={["area"]} title="CPU" height={140} data={fromValues(s.cpu, (i) => (i === s.cpu.length - 1 ? "now" : `-${s.cpu.length - 1 - i}`))} />
            <div className="mt-4 grid grid-cols-4 gap-2 border-t border-dashed pt-4">
              {([["CPU", s.cpu.at(-1) ?? 0], ["Memory", s.ramUsed], ["Disk", s.diskUsed], ["Traffic", Math.min(100, Math.round(((s.trafficUsed ?? 0) / (PLANS.find((p) => p.name === s.plan && p.processor === s.processor)?.bandwidth || 1)) * 100))]] as const).map(([label, value]) => (
                <Ring key={label} label={label} value={value} size={64} />
              ))}
            </div>
          </SectionCard>
        ))}
        </Paged>
      </div>
      <SectionCard title="Alert rules">
        {alertRules.length ? (
          <Paged className="tile-list">
            {alertRules.map((r) => {
              const s = services.find((x) => x.id === r.serviceId);
              const value = !s ? 0 : r.metric === "cpu" ? s.cpu.at(-1) ?? 0 : r.metric === "ram" ? s.ramUsed : s.diskUsed;
              return (
                <li key={r.id} className="flex flex-wrap items-center gap-3">
                  <Status value={value >= r.threshold ? "firing" : "ok"} />
                  <span className="mr-auto"><b className="font-medium">{s?.hostname}</b> — {r.metric.toUpperCase()} ≥ {r.threshold}<T>% (now</T> {value}%)</span>
                  <ActionForm action={removeAlertRule} hidden={{ id: r.id }} submit="Remove" variant="ghost" small />
                </li>
              );
            })}
          </Paged>
        ) : <EmptyState><T>No alert rules yet.</T></EmptyState>}
      </SectionCard>
    </>
  );
}
