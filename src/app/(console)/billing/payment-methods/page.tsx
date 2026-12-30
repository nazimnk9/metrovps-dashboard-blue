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
            <article key={p.id} className="animate-rise space-y-3">
              <div className="relative flex aspect-[1.75] flex-col justify-between overflow-hidden rounded-3xl bg-ink p-5 text-ink-foreground shadow-soft ring-1 ring-input transition-transform duration-300 hover:-translate-y-1 hover:-rotate-1">
                <span aria-hidden className="absolute -top-16 -right-10 size-48 rounded-full border-[18px] border-primary/70" />
                <span aria-hidden className="absolute -right-6 -bottom-20 size-40 rounded-full border-[10px] border-brand-sky/30" />
                <div className="relative flex items-center justify-between gap-2">
                  <b className="flex items-center gap-2 font-display text-lg"><CreditCard className="size-5" />{p.kind}</b>
                  {p.isDefault && <Badge><T>Default</T></Badge>}
                </div>
                <p className="relative font-mono text-xl tracking-[0.2em] sm:text-2xl">•••• •••• {p.last4}</p>
                <p className="relative text-sm text-muted-foreground">{p.label}</p>
              </div>
              <div className="flex gap-2">
                {!p.isDefault && <ActionForm action={setDefaultPayment} hidden={{ id: p.id }} submit="Make default" variant="ghost" small />}
                <ActionForm action={removePaymentMethod} hidden={{ id: p.id }} submit="Remove" variant="danger" small confirm={`Remove ${p.label}?`} />
              </div>
            </article>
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
