import type { Metadata } from "next";
import Link from "next/link";
import { Award, Briefcase, Percent, TrendingUp } from "lucide-react";
import { T } from "@/components/i18n";
import { PageHeader } from "@/components/shared/page-header";
import { StatGrid } from "@/components/shared/stat-grid";
import { Taka } from "@/components/shared/taka";
import { Button } from "@/components/ui/button";
import { SectionCard } from "@/components/shared/section-card";
import { ResellerOrder } from "@/features/b2b/order";
import { ResellerPricing } from "@/features/b2b/pricing";
import { resellerSales, tierFor, TIERS } from "@/lib/policy";
import { COMMISSION, money } from "@/lib/catalog";
import { loadAccount } from "@/server/account";

export const metadata: Metadata = { title: "B2B Dashboard" };

export default async function Page() {
  const { data } = await loadAccount();
  const sales = resellerSales(data.ledger);
  const tier = tierFor(sales);
  const next = TIERS.find((t) => t.min > sales);
  const rate = (base: number) => `${Math.round((base + tier.bonus) * 100)}%`;
  return (
    <>
      <PageHeader title="B2B Dashboard" description="Reseller pricing, commission and credit at a glance.">
        <Button asChild variant="outline"><Link href="/b2b/api"><T>API Settings</T></Link></Button>
        <Button asChild variant="outline"><Link href="/b2b/ledger"><T>Ledger</T></Link></Button>
        <Button asChild><Link href="/b2b/transfer"><T>Transfer Credit</T></Link></Button>
      </PageHeader>
      <StatGrid items={[
        { label: "B2B balance", value: <Taka value={data.b2bBalance} />, icon: Briefcase },
        { label: "Intel commission", value: rate(COMMISSION.Intel), icon: Percent, note: "Prices below reflect your reseller cost." },
        { label: "AMD commission", value: rate(COMMISSION.AMD), icon: Percent, note: "Prices below reflect your reseller cost." },
        { label: "Sales in 30 days", value: <Taka value={sales} />, icon: TrendingUp },
        { label: "Tier", value: tier.name, icon: Award, note: next ? `${money(next.min - sales)} more for ${next.name}` : undefined },
      ]} />
      <SectionCard className="mb-4" title="Order a server for a client" description="Paid from B2B credit at your tier price.">
        <ResellerOrder bonus={tier.bonus} />
      </SectionCard>
      <ResellerPricing bonus={tier.bonus} />
    </>
  );
}
