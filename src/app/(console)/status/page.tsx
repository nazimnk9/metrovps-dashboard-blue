import type { Metadata } from "next";
import { cn } from "cn";
import { T } from "@/components/i18n";
import { PageHeader } from "@/components/shared/page-header";
import { SectionCard } from "@/components/shared/section-card";
import { Status } from "@/components/shared/status";
import { Taka } from "@/components/shared/taka";
import { date } from "@/lib/catalog";
import { loadAccount } from "@/server/account";
import { backend } from "@/server/backend";

export const metadata: Metadata = { title: "System Status" };

// Sample data. Replace with the real status feed when the backend is connected.
const SYSTEMS = [["Cloud servers — Dhaka", "operational"], ["Cloud servers — Singapore", "operational"], ["Network and peering", "operational"], ["DNS", "operational"], ["Snapshot storage", "maintenance"], ["Billing and payments", "operational"], ["Customer console and API", "operational"]] as const;
const NOTES = [["Scheduled maintenance: snapshot storage", "Friday 02:00–03:00 (Dhaka time). New snapshots may be delayed."], ["Resolved: elevated latency in Singapore", "Routing was restored after 18 minutes."]] as const;

export default async function Page() {
  const { data } = await loadAccount();
  const outages = await backend().getIncidents();
  return (
    <>
      <PageHeader title="System status" description="Sample status information for the demo." />
      <div className="grid items-start gap-4 lg:grid-cols-[minmax(0,1fr)_22rem]">
        <SectionCard title="Services">
          <ul className="space-y-5">
            {SYSTEMS.map(([name, state]) => (
              <li key={name}>
                <p className="mb-2 flex flex-wrap items-center justify-between gap-2 text-sm font-medium"><T>{name}</T><Status value={state} /></p>
                <div aria-hidden className="flex gap-0.5">{Array.from({ length: 45 }, (_, i) => <span key={i} className={cn("h-8 flex-1 rounded-full transition-transform hover:scale-y-125", state === "maintenance" && i === 44 ? "bg-warning" : "bg-success/70")} />)}</div>
              </li>
            ))}
          </ul>
        </SectionCard>
        <SectionCard title="Announcements">
          <ol className="ml-2 space-y-6 border-l-4 border-primary/20">{NOTES.map(([title, text]) => <li key={title} className="relative pl-5 before:absolute before:top-0.5 before:-left-[10px] before:size-4 before:rounded-full before:border-4 before:border-primary before:bg-card"><b className="block text-sm font-medium"><T>{title}</T></b><span className="text-sm text-muted-foreground"><T>{text}</T></span></li>)}</ol>
        </SectionCard>
      </div>
      <SectionCard className="mt-4" title="SLA credits" description="Below 99.9% uptime in a month 10% of the monthly fee is credited, below 99% 25%, below 95% all of it.">
        <ul className="space-y-1 text-sm text-muted-foreground">
          {outages.map((o) => <li key={o.id}>{date(o.at)} · {o.region} · {o.minutes} <T>minutes of downtime</T></li>)}
        </ul>
        <ul className="mt-3 space-y-1 text-sm">
          {data.slaCredits.map((c) => <li key={c.key}><b className="font-medium">{c.server}</b> · {c.month} · {c.uptime.toFixed(2)}% · <Taka value={c.amount} /></li>)}
        </ul>
      </SectionCard>
    </>
  );
}
