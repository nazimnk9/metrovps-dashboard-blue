import type { Metadata } from "next";
import { Globe, Network, PlusCircle } from "lucide-react";
import { T } from "@/components/i18n";
import { ActionForm } from "@/components/shared/action-form";
import { DataTable } from "@/components/shared/data-table";
import { Flag } from "@/components/shared/flag";
import { FormSheet } from "@/components/shared/form-sheet";
import { PageHeader } from "@/components/shared/page-header";
import { SectionCard } from "@/components/shared/section-card";
import { StatGrid } from "@/components/shared/stat-grid";
import { orderIp, releaseIp } from "@/features/platform/actions";
import { setPtr } from "@/features/services/actions";
import { EXTRA_IP_PRICE, money, REGIONS } from "@/lib/catalog";
import { loadAccount } from "@/server/account";

export const metadata: Metadata = { title: "IP Addresses" };

export default async function Page() {
  const { ips } = (await loadAccount()).data;
  return (
    <>
      <PageHeader title="IP addresses" description="Order extra addresses and set reverse DNS (PTR).">
        <FormSheet label="Order IP" icon={<PlusCircle />} description={`${money(EXTRA_IP_PRICE)} per month (sample price)`}>
          <ActionForm action={orderIp} submit="Order address" fields={[{ name: "region", type: "select", label: "Region", options: REGIONS, wide: true }]} />
        </FormSheet>
      </PageHeader>
      <StatGrid items={[
        { label: "IP addresses", value: ips.length, icon: Network },
        { label: "Bangladesh", value: ips.filter((i) => i.location === "Bangladesh").length, icon: Globe },
        { label: "Singapore", value: ips.filter((i) => i.location === "Singapore").length, icon: Globe },
        { label: "Extra addresses", value: ips.filter((i) => i.extra).length, icon: PlusCircle },
      ]} />
      <SectionCard>
        <DataTable name="ip-addresses" view="cards" columns={["Location", "Address", "Reverse DNS (PTR)", "Verify", "Actions"]} rows={ips.map((ip) => ({
          key: ip.address, tag: ip.location, search: `${ip.address} ${ip.ptr} ${ip.location}`, sort: [ip.location, ip.address, ip.ptr, "", ""],
          cells: [
            <span key="l" className="flex items-center gap-2"><Flag region={ip.location} />{ip.location}</span>,
            <b key="a" className="font-mono text-xs">{ip.address}</b>,
            <span key="p" className="font-mono text-xs">{ip.ptr}</span>,
            <a key="v" className="font-medium text-primary hover:underline" target="_blank" rel="noreferrer" href={`https://mxtoolbox.com/SuperTool.aspx?action=ptr%3a${ip.address}`}><T>MxToolbox</T></a>,
            <span key="x" className="flex gap-2">
              <FormSheet label="Edit PTR" small variant="ghost" title={ip.address}><ActionForm action={setPtr} hidden={{ address: ip.address }} submit="Save PTR" fields={[{ name: "ptr", label: "Reverse DNS (PTR)", value: ip.ptr, wide: true }]} /></FormSheet>
              {ip.extra && <ActionForm action={releaseIp} hidden={{ address: ip.address }} submit="Release" variant="danger" small confirm={`Release ${ip.address}?`} />}
            </span>,
          ],
        }))} />
      </SectionCard>
    </>
  );
}
