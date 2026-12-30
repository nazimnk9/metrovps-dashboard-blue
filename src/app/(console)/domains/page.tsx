import type { Metadata } from "next";
import Link from "next/link";
import { CircleCheck, Clock, Download, Globe, PlusCircle, RefreshCw } from "lucide-react";
import { T } from "@/components/i18n";
import { ActionForm } from "@/components/shared/action-form";
import { DataTable } from "@/components/shared/data-table";
import { FormSheet } from "@/components/shared/form-sheet";
import { PageHeader } from "@/components/shared/page-header";
import { SectionCard } from "@/components/shared/section-card";
import { StatGrid } from "@/components/shared/stat-grid";
import { Status } from "@/components/shared/status";
import { Button } from "@/components/ui/button";
import { renewDomain, setDomainAutoRenew, setNameservers } from "@/features/platform/actions";
import { requestEppCode, setDomainFlag } from "@/features/resources/actions";
import { date, DOMAIN_PRICE, money } from "@/lib/catalog";
import { DOMAIN_LIFE, domainStage } from "@/lib/policy";
import { loadAccount } from "@/server/account";

export const metadata: Metadata = { title: "My Domains" };

export default async function Page() {
  const { domains } = (await loadAccount()).data;
  const active = domains.filter((d) => d.status === "active").length;
  return (
    <>
      <PageHeader title="My domains" description="Renew, set nameservers and control auto-renewal.">
        <Button asChild variant="outline"><a href="/api/export/domains"><Download /><T>Export CSV</T></a></Button>
        <Button asChild><Link href="/domains/register"><PlusCircle /><T>Register domain</T></Link></Button>
      </PageHeader>
      <StatGrid items={[
        { label: "Domains", value: domains.length, icon: Globe },
        { label: "Active", value: active, icon: CircleCheck, tone: "success" },
        { label: "Pending", value: domains.length - active, icon: Clock, tone: "warning" },
        { label: "Auto-renew on", value: domains.filter((d) => d.autoRenew).length, icon: RefreshCw },
      ]} />
      <SectionCard>
        <DataTable name="domains" view="cards" columns={["Domain", "Registered", "Next due", "Auto-renew", "Status", "Actions"]} rows={domains.map((d) => {
          const stage = d.status === "active" ? domainStage(d.nextDue) : d.status;
          const cost = DOMAIN_PRICE + (stage === "redemption" ? DOMAIN_LIFE.redemptionFee : 0);
          return {
          key: d.name, tag: stage, search: d.name, sort: [d.name, d.registered, d.nextDue, d.autoRenew ? "on" : "off", stage, ""],
          details: [["Nameservers", d.nameservers?.join(", ") || "—"], ["Lock transfer", d.locked ? "On" : "Off"], ["WHOIS privacy", d.privacy ? "On" : "Off"], ["Yearly", money(DOMAIN_PRICE)]],
          cells: [
            <b key="n" className="font-mono font-medium">{d.name}</b>, date(d.registered), date(d.nextDue),
            <ActionForm key={`a${d.autoRenew}`} action={setDomainAutoRenew} hidden={{ name: d.name, on: String(!d.autoRenew) }} submit={d.autoRenew ? "On" : "Off"} variant={d.autoRenew ? "primary" : "ghost"} small />,
            <Status key="s" value={stage} />,
            <FormSheet key="m" label="Manage" small variant="ghost" title={d.name} keepOpen>
              <div className="space-y-8">
                <ActionForm action={setNameservers} hidden={{ name: d.name }} submit="Save nameservers" fields={[{ name: "ns1", label: "Nameserver 1", value: d.nameservers?.[0] ?? "ns1.metrovps.com", wide: true }, { name: "ns2", label: "Nameserver 2", value: d.nameservers?.[1] ?? "ns2.metrovps.com", wide: true }]} />
                {stage === "expired"
                  ? <p className="text-sm text-destructive"><T>This domain has been released and cannot be renewed.</T></p>
                  : <ActionForm action={renewDomain} hidden={{ name: d.name }} submit="Renew for 1 year" confirm={`Pay ${money(cost)} from your wallet to renew ${d.name}?`} />}
                <div className="flex flex-wrap items-start gap-2 border-t pt-4">
                  <ActionForm key={`l${d.locked}`} action={setDomainFlag} hidden={{ name: d.name, flag: "locked", on: String(!d.locked) }} submit={d.locked ? "Unlock transfer" : "Lock transfer"} variant="ghost" />
                  <ActionForm key={`p${d.privacy}`} action={setDomainFlag} hidden={{ name: d.name, flag: "privacy", on: String(!d.privacy) }} submit={d.privacy ? "Turn privacy off" : "Turn on WHOIS privacy"} variant="ghost" />
                  <ActionForm action={requestEppCode} hidden={{ name: d.name }} submit="Get transfer code" variant="ghost" />
                </div>
                <Link href="/dns" className="block text-sm font-medium text-primary hover:underline"><T>Manage DNS records →</T></Link>
              </div>
            </FormSheet>,
          ],
        };
        })} />
      </SectionCard>
    </>
  );
}
