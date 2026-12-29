import Link from "next/link";
import { DataTable } from "@/components/shared/data-table";
import { SectionCard } from "@/components/shared/section-card";
import { Status } from "@/components/shared/status";
import { dateTime } from "@/lib/catalog";
import type { Ticket } from "@/lib/types";

export function TicketList({ tickets }: { tickets: Ticket[] }) {
  return (
    <SectionCard>
      <DataTable name="tickets" empty="No tickets yet." columns={["Ticket", "Subject", "Department", "Status", "Last update"]} rows={tickets.map((t) => ({
        key: t.id, tag: t.status, search: `${t.id} ${t.department} ${t.subject}`, sort: [t.id, t.subject, t.department, t.status, t.updated],
        details: [["Priority", t.priority], ["Related Service", t.service], ["Conversation", <span key="m" className="block whitespace-pre-wrap">{t.messages.at(-1)?.body}</span>]],
        cells: [<Link key="i" href={`/support/${t.id}`} className="font-mono font-medium text-primary hover:underline">{t.id}</Link>, <Link key="s" href={`/support/${t.id}`} className="font-medium hover:text-primary">{t.subject}</Link>, t.department, <Status key="t" value={t.status} />, dateTime(t.updated)],
      }))} />
    </SectionCard>
  );
}
