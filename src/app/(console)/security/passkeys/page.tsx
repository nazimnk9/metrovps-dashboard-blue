import type { Metadata } from "next";
import { Fingerprint, PlusCircle } from "lucide-react";
import { T } from "@/components/i18n";
import { ActionForm } from "@/components/shared/action-form";
import { EmptyState } from "@/components/shared/empty-state";
import { FormSheet } from "@/components/shared/form-sheet";
import { PageHeader } from "@/components/shared/page-header";
import { SectionCard } from "@/components/shared/section-card";
import { addPasskey, removePasskey } from "@/features/security/actions";
import { date } from "@/lib/catalog";
import { loadAccount } from "@/server/account";

export const metadata: Metadata = { title: "Passkeys" };

export default async function Page() {
  const { passkeys } = (await loadAccount()).data;
  return (
    <>
      <PageHeader title="Passkeys" description="Sign in with your device's biometrics, PIN or a security key.">
        <FormSheet label="Add passkey" icon={<PlusCircle />} description="Confirm your current password first.">
          <ActionForm action={addPasskey} submit="Add passkey" reset fields={[{ name: "name", label: "Device name", placeholder: "My laptop", wide: true }, { name: "password", type: "password", label: "Current password", wide: true }]} />
        </FormSheet>
      </PageHeader>
      {!passkeys.length && <EmptyState><T>No passkeys registered yet.</T></EmptyState>}
      <ul className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {passkeys.map((k) => (
          <li key={k.id}>
            <SectionCard title={<span className="flex items-center gap-2"><Fingerprint className="size-4 text-primary" />{k.name}</span>} description={`Added ${date(k.added)}`}>
              <ActionForm action={removePasskey} hidden={{ id: k.id }} submit="Delete" variant="danger" small confirm={`Delete the passkey "${k.name}"?`} />
            </SectionCard>
          </li>
        ))}
      </ul>
    </>
  );
}
