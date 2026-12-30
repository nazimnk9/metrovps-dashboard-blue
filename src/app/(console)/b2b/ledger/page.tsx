import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, Briefcase, Download } from "lucide-react";
import { cn } from "cn";
import { T } from "@/components/i18n";
import { DataTable } from "@/components/shared/data-table";
import { PageHeader } from "@/components/shared/page-header";
import { SectionCard } from "@/components/shared/section-card";
import { StatGrid } from "@/components/shared/stat-grid";
import { Status } from "@/components/shared/status";
import { Taka } from "@/components/shared/taka";
import { TradingChart } from "@/components/shared/trading-chart";
import { Button } from "@/components/ui/button";
import { balanceCandles } from "@/lib/candles";
import { dateTime } from "@/lib/catalog";
import { loadAccount } from "@/server/account";

export const metadata: Metadata = { title: "B2B Ledger" };

export default async function Page() {
  const { data } = await loadAccount();
  return (
    <>
      <PageHeader title="B2B Ledger" description="Your B2B balance and transaction history.">
        <Button asChild variant="outline"><Link href="/b2b"><ArrowLeft /><T>Back to B2B Dashboard</T></Link></Button>
        <Button asChild variant="outline"><a href="/api/export/ledger"><Download /><T>Export CSV</T></a></Button>
      </PageHeader>
      <StatGrid items={[{ label: "B2B Balance", value: <Taka value={data.b2bBalance} />, icon: Briefcase }]} />
      <SectionCard className="mb-5" title="Balance chart" description="Daily opening, highest, lowest and closing balance">
        <TradingChart title="B2B Balance" unit="৳" kinds={["candles", "area", "line"]} volume="Moved" height={320} data={balanceCandles(data.ledger)} />
      </SectionCard>
      <SectionCard title="Transaction history">
        <DataTable name="b2b-ledger" columns={["Date", "Type", "Amount", "Balance After", "Reference", "Description"]} rows={data.ledger.map((l) => ({
          key: l.id, tag: l.type, search: `${l.reference} ${l.description} ${l.type}`, sort: [l.at, l.type, l.amount, l.balance, l.reference, l.description],
          cells: [dateTime(l.at), <Status key="s" value={l.type} />, <Taka key="a" value={l.amount} className={cn("font-medium", l.type === "credit" ? "text-success" : "text-destructive")} />, <Taka key="b" value={l.balance} />, <span key="r" className="font-mono text-xs">{l.reference}</span>, l.description],
        }))} />
      </SectionCard>
    </>
  );
}
