import type { Metadata } from "next";
import { CreditCard, PlusCircle } from "lucide-react";
import { T } from "@/components/i18n";
import { ActionForm } from "@/components/shared/action-form";
import { EmptyState } from "@/components/shared/empty-state";
import { FormSheet } from "@/components/shared/form-sheet";
import { PageHeader } from "@/components/shared/page-header";
import { SectionCard } from "@/components/shared/section-card";
import { Status } from "@/components/shared/status";
import { Badge } from "@/components/ui/badge";
import { addPaymentMethod, removePaymentMethod, setAutoTopUp, setDefaultPayment } from "@/features/platform/actions";
import { PAYMENT_KINDS } from "@/lib/catalog";
import { loadAccount } from "@/server/account";

export const metadata: Metadata = { title: "Payment Methods" };

export default async function Page() {
  const { paymentMethods, autoTopUp } = (await loadAccount()).data;
  return (
    <>
      <PageHeader title="Payment methods" description="Saved methods and automatic wallet top-up.">
        <FormSheet label="Add method" icon={<PlusCircle />} description="Only a label and the last 4 digits are stored. Never enter a full card number or PIN.">
          <ActionForm action={addPaymentMethod} submit="Save method" reset fields={[{ name: "kind", type: "select", label: "Type", options: PAYMENT_KINDS }, { name: "label", label: "Label", placeholder: "Office card" }, { name: "last4", label: "Last 4 digits", wide: true }]} />
        </FormSheet>
      </PageHeader>
      <div className="grid items-start gap-4 lg:grid-cols-[minmax(0,1fr)_22rem]">
        <div className="grid gap-4 sm:grid-cols-2">
          {paymentMethods.map((p) => (
            <SectionCard key={p.id} title={<span className="flex items-center gap-2"><CreditCard className="size-4 text-primary" />{p.kind}</span>} description={p.label} actions={p.isDefault && <Badge><T>Default</T></Badge>}>
              <p className="mb-4 font-mono text-lg tracking-widest">•••• {p.last4}</p>
              <div className="flex gap-2">
                {!p.isDefault && <ActionForm action={setDefaultPayment} hidden={{ id: p.id }} submit="Make default" variant="ghost" small />}
                <ActionForm action={removePaymentMethod} hidden={{ id: p.id }} submit="Remove" variant="danger" small confirm={`Remove ${p.label}?`} />
              </div>
            </SectionCard>
          ))}
          {!paymentMethods.length && <EmptyState><T>No saved methods.</T></EmptyState>}
        </div>
        <SectionCard title="Auto top-up" description="Add funds when the balance runs low" actions={<Status value={autoTopUp.enabled ? "enabled" : "off"} />}>
          <ActionForm key={JSON.stringify(autoTopUp)} action={setAutoTopUp} submit="Save" fields={[
            { name: "enabled", type: "toggle", label: "Enable auto top-up", checked: autoTopUp.enabled },
            { name: "threshold", type: "number", label: "When below (BDT)", value: String(autoTopUp.threshold) }, { name: "amount", type: "number", label: "Add (BDT)", value: String(autoTopUp.amount) },
          ]} />
        </SectionCard>
      </div>
    </>
  );
}
