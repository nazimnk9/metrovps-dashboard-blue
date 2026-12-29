import type { Metadata } from "next";
import { cn } from "cn";
import { T } from "@/components/i18n";
import { PageHeader } from "@/components/shared/page-header";
import { SectionCard } from "@/components/shared/section-card";
import { Status } from "@/components/shared/status";

export const metadata: Metadata = { title: "System Status" };

// Sample data. Replace with the real status feed when the backend is connected.
const SYSTEMS = [["Cloud servers — Dhaka", "operational"], ["Cloud servers — Singapore", "operational"], ["Network and peering", "operational"], ["DNS", "operational"], ["Snapshot storage", "maintenance"], ["Billing and payments", "operational"], ["Customer console and API", "operational"]] as const;
const NOTES = [["Scheduled maintenance: snapshot storage", "Friday 02:00–03:00 (Dhaka time). New snapshots may be delayed."], ["Resolved: elevated latency in Singapore", "Routing was restored after 18 minutes."]] as const;

export default function Page() {
  return (
    <>
      <PageHeader title="System status" description="Sample status information for the demo." />
      <div className="grid items-start gap-4 lg:grid-cols-[minmax(0,1fr)_22rem]">
        <SectionCard title="Services">
          <ul className="space-y-5">
            {SYSTEMS.map(([name, state]) => (
              <li key={name}>
                <p className="mb-2 flex flex-wrap items-center justify-between gap-2 text-sm font-medium"><T>{name}</T><Status value={state} /></p>
                <div aria-hidden className="flex gap-0.5">{Array.from({ length: 45 }, (_, i) => <span key={i} className={cn("h-6 flex-1 rounded-sm", state === "maintenance" && i === 44 ? "bg-warning" : "bg-success/70")} />)}</div>
              </li>
            ))}
          </ul>
        </SectionCard>
        <SectionCard title="Announcements">
          <ol className="space-y-5 border-l pl-4">{NOTES.map(([title, text]) => <li key={title}><b className="block text-sm font-medium"><T>{title}</T></b><span className="text-sm text-muted-foreground"><T>{text}</T></span></li>)}</ol>
        </SectionCard>
      </div>
    </>
  );
}
