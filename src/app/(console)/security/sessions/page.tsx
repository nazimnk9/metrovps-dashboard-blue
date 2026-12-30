import type { Metadata } from "next";
import { ActionForm } from "@/components/shared/action-form";
import { DataTable } from "@/components/shared/data-table";
import { PageHeader } from "@/components/shared/page-header";
import { SectionCard } from "@/components/shared/section-card";
import { Status } from "@/components/shared/status";
import { revokeSession } from "@/features/platform/actions";
import { dateTime } from "@/lib/catalog";
import { loadAccount } from "@/server/account";

export const metadata: Metadata = { title: "Sessions" };

export default async function Page() {
  const { sessions } = (await loadAccount()).data;
  return (
    <>
      <PageHeader title="Sessions" description="Sample data. Removing an entry here does not sign a real device out until a backend tracks sessions.">
        {sessions.length > 1 && <ActionForm action={revokeSession} hidden={{ id: "others" }} submit="Remove all others" variant="danger" confirm="Remove every session except this one?" />}
      </PageHeader>
      <SectionCard>
        <DataTable name="sessions" view="cards" columns={["Device", "IP address", "Location", "Last seen", "Actions"]} rows={sessions.map((s) => ({
          key: s.id, search: `${s.device} ${s.ip} ${s.location}`, sort: [s.device, s.ip, s.location, s.seen, ""],
          cells: [<b key="d" className="font-medium">{s.device}</b>, <span key="i" className="font-mono text-xs">{s.ip}</span>, s.location, dateTime(s.seen),
            s.current ? <Status key="c" value="active" /> : <ActionForm key="r" action={revokeSession} hidden={{ id: s.id }} submit="Remove" variant="danger" small />],
        }))} />
      </SectionCard>
    </>
  );
}
