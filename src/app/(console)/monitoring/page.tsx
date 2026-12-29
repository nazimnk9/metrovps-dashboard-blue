import type { Metadata } from "next";
import Link from "next/link";
import { PlusCircle } from "lucide-react";
import { T } from "@/components/i18n";
import { ActionForm } from "@/components/shared/action-form";
import { ColumnChart } from "@/components/shared/charts";
import { EmptyState } from "@/components/shared/empty-state";
import { FormSheet } from "@/components/shared/form-sheet";
import { PageHeader } from "@/components/shared/page-header";
import { SectionCard } from "@/components/shared/section-card";
import { Status } from "@/components/shared/status";
import { addAlertRule, removeAlertRule } from "@/features/platform/actions";
import { PLANS } from "@/lib/catalog";
import { loadAccount } from "@/server/account";

export const metadata: Metadata = { title: "Monitoring" };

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
      <div className="mb-4 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {services.map((s) => (
          <SectionCard key={s.id} title={<Link href={`/servers/${s.id}`} className="hover:text-primary">{s.hostname}</Link>} actions={<Status value={s.status} />}>
            <ColumnChart title="CPU" max={100} suffix="%" height={120} data={s.cpu.map((value, i) => ({ label: i === s.cpu.length - 1 ? "now" : `-${s.cpu.length - 1 - i}`, value }))} />
            <dl className="mt-4 grid grid-cols-4 gap-2 border-t pt-3 text-center">
              {([["CPU", s.cpu.at(-1) ?? 0], ["Memory", s.ramUsed], ["Disk", s.diskUsed], ["Traffic", Math.min(100, Math.round(((s.trafficUsed ?? 0) / (PLANS.find((p) => p.name === s.plan && p.processor === s.processor)?.bandwidth || 1)) * 100))]] as const).map(([label, value]) => (
                <div key={label}><dt className="text-xs text-muted-foreground"><T>{label}</T></dt><dd className="font-semibold tabular-nums">{value}%</dd></div>
              ))}
            </dl>
          </SectionCard>
        ))}
      </div>
      <SectionCard title="Alert rules">
        {alertRules.length ? (
          <ul className="divide-y">
            {alertRules.map((r) => {
              const s = services.find((x) => x.id === r.serviceId);
              const value = !s ? 0 : r.metric === "cpu" ? s.cpu.at(-1) ?? 0 : r.metric === "ram" ? s.ramUsed : s.diskUsed;
              return (
                <li key={r.id} className="flex flex-wrap items-center gap-3 py-3 text-sm">
                  <Status value={value >= r.threshold ? "firing" : "ok"} />
                  <span className="mr-auto"><b className="font-medium">{s?.hostname}</b> — {r.metric.toUpperCase()} ≥ {r.threshold}<T>% (now</T> {value}%)</span>
                  <ActionForm action={removeAlertRule} hidden={{ id: r.id }} submit="Remove" variant="ghost" small />
                </li>
              );
            })}
          </ul>
        ) : <EmptyState><T>No alert rules yet.</T></EmptyState>}
      </SectionCard>
    </>
  );
}
