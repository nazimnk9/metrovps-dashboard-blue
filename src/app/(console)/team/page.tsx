import type { Metadata } from "next";
import { PlusCircle } from "lucide-react";
import { ActionForm } from "@/components/shared/action-form";
import { DataTable } from "@/components/shared/data-table";
import { FormSheet } from "@/components/shared/form-sheet";
import { PageHeader } from "@/components/shared/page-header";
import { SectionCard } from "@/components/shared/section-card";
import { Status } from "@/components/shared/status";
import { inviteMember, removeMember, setMemberRole } from "@/features/platform/actions";
import { date, ROLES } from "@/lib/catalog";
import { loadAccount } from "@/server/account";

export const metadata: Metadata = { title: "Team Members" };

export default async function Page() {
  const { members } = (await loadAccount()).data;
  return (
    <>
      <PageHeader title="Team members" description="Give colleagues a role on this account. In the demo, invitations are recorded only.">
        <FormSheet label="Invite member" icon={<PlusCircle />}><ActionForm action={inviteMember} submit="Send invite" reset fields={[{ name: "email", type: "email", label: "Email", wide: true }, { name: "role", type: "select", label: "Role", options: ROLES, value: "Developer", wide: true }]} /></FormSheet>
      </PageHeader>
      <SectionCard>
        <DataTable name="team" view="cards" empty="You are the only member." columns={["Email", "Role", "Added", "Status", "Actions"]} rows={members.map((m) => ({
          key: m.id, tag: m.role, search: `${m.email} ${m.role}`, sort: [m.email, m.role, m.added, m.status, ""],
          cells: [
            <b key="e" className="font-medium">{m.email}</b>, m.role, date(m.added), <Status key="s" value={m.status} />,
            <span key="a" className="flex gap-2">
              <FormSheet label="Change role" small variant="ghost" title={m.email}><ActionForm action={setMemberRole} hidden={{ id: m.id }} submit="Save role" fields={[{ name: "role", type: "select", label: "Role", options: ROLES, value: m.role, wide: true }]} /></FormSheet>
              <ActionForm action={removeMember} hidden={{ id: m.id }} submit="Remove" variant="danger" small confirm={`Remove ${m.email}?`} />
            </span>,
          ],
        }))} />
      </SectionCard>
    </>
  );
}
