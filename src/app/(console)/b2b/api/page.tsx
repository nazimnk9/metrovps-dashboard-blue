import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, PlusCircle } from "lucide-react";
import { T } from "@/components/i18n";
import { ActionForm } from "@/components/shared/action-form";
import { CopyButton } from "@/components/shared/copy-button";
import { DetailList } from "@/components/shared/detail-list";
import { EmptyState } from "@/components/shared/empty-state";
import { FormSheet } from "@/components/shared/form-sheet";
import { Paged } from "@/components/shared/paged";
import { PageHeader } from "@/components/shared/page-header";
import { PageTabs } from "@/components/shared/page-tabs";
import { SectionCard } from "@/components/shared/section-card";
import { Status } from "@/components/shared/status";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { addIp, removeIp, rotateKey, setApiActive } from "@/features/b2b/actions";
import { dateTime } from "@/lib/catalog";
import { loadAccount } from "@/server/account";

export const metadata: Metadata = { title: "B2B API Settings" };

export default async function Page() {
  const { api } = (await loadAccount()).data;
  return (
    <>
      <PageHeader title="B2B API Settings" description="Manage your B2B API key and IP whitelist.">
        <Button asChild variant="outline"><Link href="/b2b"><ArrowLeft /><T>Back to B2B Dashboard</T></Link></Button>
      </PageHeader>
      <PageTabs tabs={[
        { label: "API key", content: (
          <SectionCard title="API key" description="Send it as the X-B2B-API-Key header" actions={<Status value={api.active ? "active" : "off"} />} contentClassName="space-y-4">
            <div className="flex gap-2"><Input readOnly value={api.key} aria-label="API key" className="min-w-0 flex-1 font-mono text-xs" /><CopyButton value={api.key} /></div>
            <p className="text-xs text-muted-foreground"><T>The secret is shown only once, right after you rotate the key. Send it as X-B2B-API-Secret.</T></p>
            <DetailList items={[["Last used", dateTime(api.lastUsed)], ["Created", dateTime(api.created)]]} />
            <div className="flex flex-wrap items-start gap-2">
              <ActionForm action={rotateKey} submit="Rotate key" confirm="The current key stops working immediately." />
              <ActionForm key={String(api.active)} action={setApiActive} hidden={{ active: String(!api.active) }} submit={api.active ? "Deactivate" : "Activate"} variant={api.active ? "danger" : "ghost"} confirm={api.active ? "API calls with this key will be rejected." : undefined} />
            </div>
          </SectionCard>
        ) },
        { label: "IP whitelist", content: (
          <SectionCard title="IP whitelist" description={`${api.whitelist.length} of 20 used. An empty list allows every IP.`}
            actions={<FormSheet label="Add IP" small icon={<PlusCircle />}><ActionForm action={addIp} submit="Add IP" reset fields={[{ name: "ip", label: "IP address", placeholder: "IPv4 or IPv6", wide: true }]} /></FormSheet>}>
            {api.whitelist.length ? <Paged className="tile-list">{api.whitelist.map((ip) => (
              <li key={ip} className="flex items-center justify-between gap-3 font-mono"><span className="break-all">{ip}</span><ActionForm action={removeIp} hidden={{ ip }} submit="Remove" variant="ghost" small /></li>
            ))}</Paged> : <EmptyState><T>All IPs are allowed.</T></EmptyState>}
          </SectionCard>
        ) },
        { label: "WHMCS module", content: <SectionCard title="WHMCS module"><p className="text-sm text-muted-foreground"><T>Official module to connect the MetroVPS B2B API to your billing system. Add the repository and documentation links when connecting the backend.</T></p></SectionCard> },
      ]} />
    </>
  );
}
