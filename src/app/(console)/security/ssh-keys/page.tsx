import type { Metadata } from "next";
import { PlusCircle } from "lucide-react";
import { ActionForm } from "@/components/shared/action-form";
import { DataTable } from "@/components/shared/data-table";
import { FormSheet } from "@/components/shared/form-sheet";
import { PageHeader } from "@/components/shared/page-header";
import { SectionCard } from "@/components/shared/section-card";
import { addSshKey, removeSshKey } from "@/features/security/actions";
import { date } from "@/lib/catalog";
import { loadAccount } from "@/server/account";

export const metadata: Metadata = { title: "SSH Keys" };

export default async function Page() {
  const { sshKeys } = (await loadAccount()).data;
  return (
    <>
      <PageHeader title="SSH keys" description="Public keys you can install on new servers.">
        <FormSheet label="Add key" icon={<PlusCircle />}>
          <ActionForm action={addSshKey} submit="Add SSH key" reset fields={[{ name: "name", label: "Name", wide: true }, { name: "publicKey", type: "textarea", label: "Public key", placeholder: "ssh-ed25519 AAAA…", rows: 4 }]} />
        </FormSheet>
      </PageHeader>
      <SectionCard>
        <DataTable name="ssh-keys" view="cards" empty="No SSH keys yet." columns={["Name", "Public key", "Added", "Actions"]} rows={sshKeys.map((k) => ({
          key: k.id, search: k.name, sort: [k.name, k.publicKey, k.added, ""],
          cells: [<b key="n" className="font-medium">{k.name}</b>, <span key="p" className="block max-w-xs truncate font-mono text-xs text-muted-foreground">{k.publicKey}</span>, date(k.added), <ActionForm key="d" action={removeSshKey} hidden={{ id: k.id }} submit="Delete" variant="danger" small confirm={`Delete the key "${k.name}"?`} />],
        }))} />
      </SectionCard>
    </>
  );
}
