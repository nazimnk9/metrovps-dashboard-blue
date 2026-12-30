import type { Metadata } from "next";
import { T } from "@/components/i18n";
import { ActionForm } from "@/components/shared/action-form";
import { Ring } from "@/components/shared/ring";
import { PageHeader } from "@/components/shared/page-header";
import { SectionCard } from "@/components/shared/section-card";
import { createTicket } from "@/features/support/actions";
import { QUOTAS, SNAPSHOT_LIMIT } from "@/lib/catalog";
import { RESOURCE_IDS, RESOURCES } from "@/lib/resources";
import { loadAccount } from "@/server/account";

export const metadata: Metadata = { title: "Limits & Quotas" };

function Quota({ label, used, max }: { label: string; used: number; max: number }) {
  return (
    <li className="flex justify-center rounded-2xl border bg-background/60 p-4 transition-all hover:-translate-y-0.5 hover:border-primary/40">
      <Ring label={label} value={used} max={max} text={`${used}/${max}`} size={84} />
    </li>
  );
}

export default async function Page() {
  const { data: a } = await loadAccount();
  const account: [string, number, number][] = [
    ["Servers", a.services.length, QUOTAS.servers], ["Volumes", a.volumes.length, QUOTAS.volumes], ["Firewalls", a.firewalls.length, QUOTAS.firewalls],
    ["Extra IP addresses", a.ips.filter((i) => i.extra).length, QUOTAS.extraIps], ["Alert rules", a.alertRules.length, QUOTAS.alertRules],
    ["Team members", a.members.length, QUOTAS.members], ["API tokens", a.tokens.length, QUOTAS.tokens], ["Webhooks", a.webhooks.length, QUOTAS.webhooks],
    ["Payment methods", a.paymentMethods.length, QUOTAS.paymentMethods], ["Pinned pages", a.pins.length, QUOTAS.pins],
    ...a.services.map((s): [string, number, number] => [`Snapshots on ${s.hostname}`, s.snapshots.length, SNAPSHOT_LIMIT]),
  ];
  const products = RESOURCE_IDS.map((k): [string, number, number] => [RESOURCES[k].title, a.resources.filter((r) => r.kind === k).length, QUOTAS.perProduct]).filter(([, used]) => used);

  return (
    <>
      <PageHeader title="Limits and quotas" description="How much of each allowance you are using." />
      <div className="grid items-start gap-4 lg:grid-cols-[minmax(0,1fr)_22rem]">
        <div className="space-y-4">
          <SectionCard title="Account"><ul className="grid grid-cols-2 gap-3 md:grid-cols-3 2xl:grid-cols-5">{account.map(([l, u, m]) => <Quota key={l} label={l} used={u} max={m} />)}</ul></SectionCard>
          <SectionCard title="Products in use" description={`Up to ${QUOTAS.perProduct} of each`}><ul className="grid grid-cols-2 gap-3 md:grid-cols-3 2xl:grid-cols-5">{products.map(([l, u, m]) => <Quota key={l} label={l} used={u} max={m} />)}</ul></SectionCard>
        </div>
        <SectionCard title="Request an increase" description="Opens a ticket for our sales team">
          <ActionForm action={createTicket} hidden={{ department: "Sales", priority: "Low", service: "None", subject: "Limit increase request" }} submit="Send request"
            fields={[{ name: "body", type: "textarea", label: "Which limit, and how much do you need?", rows: 5 }]} />
        </SectionCard>
      </div>
    </>
  );
}
