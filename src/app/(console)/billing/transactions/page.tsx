import type { Metadata } from "next";
import { Download } from "lucide-react";
import { cn } from "cn";
import { T } from "@/components/i18n";
import { DataTable } from "@/components/shared/data-table";
import { PageHeader } from "@/components/shared/page-header";
import { SectionCard } from "@/components/shared/section-card";
import { Status } from "@/components/shared/status";
import { Taka } from "@/components/shared/taka";
import { Button } from "@/components/ui/button";
import { dateTime } from "@/lib/catalog";
import { loadAccount } from "@/server/account";

export const metadata: Metadata = { title: "Transactions" };

export default async function Page() {
  const { activity, invoices, ledger } = (await loadAccount()).data;
  const rows = [
    ...invoices.filter((i) => i.status === "paid").map((i) => ({ id: `p-${i.id}`, at: i.date, type: "debit" as const, what: `Invoice ${i.id} · ${i.service}`, amount: i.amount as number | null })),
    ...ledger.map((l) => ({ id: `l-${l.id}`, at: l.at, type: l.type, what: `B2B · ${l.description}`, amount: l.amount as number | null })),
    ...activity.filter((a) => a.action === "Funds added").map((a) => ({ id: `a-${a.id}`, at: a.at, type: "credit" as const, what: `Deposit · ${a.detail}`, amount: null })),
  ].sort((a, b) => b.at.localeCompare(a.at));
  return (
    <>
      <PageHeader title="Transactions" description="Deposits, payments and B2B credit movements together.">
        <Button asChild variant="outline"><a href="/api/export/ledger"><Download /><T>B2B ledger CSV</T></a></Button>
      </PageHeader>
      <SectionCard>
        <DataTable name="transactions" columns={["Date", "Description", "Type", "Amount"]} rows={rows.map((r) => ({
          key: r.id, tag: r.type, search: r.what, sort: [r.at, r.what, r.type, r.amount ?? ""],
          cells: [dateTime(r.at), r.what, <Status key="t" value={r.type} />, r.amount === null ? "—" : <Taka key="a" value={r.amount} className={cn("font-medium", r.type === "credit" ? "text-success" : "text-destructive")} />],
        }))} />
      </SectionCard>
    </>
  );
}
