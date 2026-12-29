import type { Metadata } from "next";
import Link from "next/link";
import { CircleCheck, Download, FileText, PlusCircle, ReceiptText, Wallet } from "lucide-react";
import { T } from "@/components/i18n";
import { ActionForm } from "@/components/shared/action-form";
import { DataTable } from "@/components/shared/data-table";
import { PageHeader } from "@/components/shared/page-header";
import { SectionCard } from "@/components/shared/section-card";
import { StatGrid } from "@/components/shared/stat-grid";
import { Status } from "@/components/shared/status";
import { Taka } from "@/components/shared/taka";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { payInvoice } from "@/features/billing/actions";
import { payAllInvoices } from "@/features/platform/actions";
import { date, money } from "@/lib/catalog";
import { loadAccount } from "@/server/account";

export const metadata: Metadata = { title: "Invoices" };

export default async function Page() {
  const { invoices, balance } = (await loadAccount()).data;
  const unpaid = invoices.filter((i) => i.status === "unpaid");
  const outstanding = unpaid.reduce((n, i) => n + i.amount, 0);
  return (
    <>
      <PageHeader title="Invoices" description="Open an invoice to print it or save it as a PDF.">
        <Button asChild variant="outline"><a href="/api/export/invoices"><Download /><T>Export CSV</T></a></Button>
        <Button asChild variant="outline"><Link href="/billing/add-funds"><PlusCircle /><T>Add funds</T></Link></Button>
        {unpaid.length > 0 && <ActionForm action={payAllInvoices} submit="Pay all" confirm={`Pay ${money(outstanding)} of unpaid invoices from your balance?`} />}
      </PageHeader>
      <StatGrid items={[
        { label: "Wallet balance", value: <Taka value={balance} />, icon: Wallet },
        { label: "Outstanding", value: <Taka value={outstanding} />, icon: FileText, tone: outstanding ? "danger" : "success" },
        { label: "Paid in total", value: <Taka value={invoices.filter((i) => i.status === "paid").reduce((n, i) => n + i.amount, 0)} />, icon: CircleCheck, tone: "success" },
        { label: "Invoices", value: invoices.length, icon: ReceiptText },
      ]} />
      <SectionCard>
        <DataTable name="invoices" columns={["Invoice", "Service", "Issued", "Due", "Amount", "Status"]} rows={invoices.map((i) => ({
          key: i.id, tag: i.status, search: `${i.id} ${i.service} ${i.status}`, sort: [i.id, i.service, i.date, i.due, i.amount, i.status],
          details: [["Billed to", i.b2b ? "B2B" : "Personal"], ["Invoice", <Link key="l" href={`/invoice/${i.id}`} className="font-medium text-primary hover:underline"><T>Print / Save PDF</T></Link>]],
          cells: [
            <Link key="id" href={`/invoice/${i.id}`} className="flex items-center gap-2 font-mono font-medium text-primary hover:underline">{i.id}{i.b2b && <Badge variant="secondary" className="font-sans">B2B</Badge>}</Link>,
            i.service, date(i.date), date(i.due), <Taka key="a" value={i.amount} className="font-medium" />,
            <span key="s" className="flex items-center gap-2"><Status value={i.status} />{i.status === "unpaid" && <ActionForm action={payInvoice} hidden={{ id: i.id }} submit="Pay" small confirm={`Pay ${money(i.amount)} for ${i.id}?`} />}</span>,
          ],
        }))} />
      </SectionCard>
    </>
  );
}
