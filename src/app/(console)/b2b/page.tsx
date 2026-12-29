import type { Metadata } from "next";
import Link from "next/link";
import { Briefcase, Percent } from "lucide-react";
import { T } from "@/components/i18n";
import { PageHeader } from "@/components/shared/page-header";
import { StatGrid } from "@/components/shared/stat-grid";
import { Taka } from "@/components/shared/taka";
import { Button } from "@/components/ui/button";
import { ResellerPricing } from "@/features/b2b/pricing";
import { COMMISSION } from "@/lib/catalog";
import { loadAccount } from "@/server/account";

export const metadata: Metadata = { title: "B2B Dashboard" };

export default async function Page() {
  const { data } = await loadAccount();
  return (
    <>
      <PageHeader title="B2B Dashboard" description="Reseller pricing, commission and credit at a glance.">
        <Button asChild variant="outline"><Link href="/b2b/api"><T>API Settings</T></Link></Button>
        <Button asChild variant="outline"><Link href="/b2b/ledger"><T>Ledger</T></Link></Button>
        <Button asChild><Link href="/b2b/transfer"><T>Transfer Credit</T></Link></Button>
      </PageHeader>
      <StatGrid items={[
        { label: "B2B balance", value: <Taka value={data.b2bBalance} />, icon: Briefcase },
        { label: "Intel commission", value: `${COMMISSION.Intel * 100}%`, icon: Percent, note: "Prices below reflect your reseller cost." },
        { label: "AMD commission", value: `${COMMISSION.AMD * 100}%`, icon: Percent, note: "Prices below reflect your reseller cost." },
      ]} />
      <ResellerPricing />
    </>
  );
}
