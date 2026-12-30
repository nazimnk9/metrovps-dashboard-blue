import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, CircleCheck, Download } from "lucide-react";
import { T } from "@/components/i18n";
import { ActionForm } from "@/components/shared/action-form";
import { Logo } from "@/components/shared/logo";
import { Status } from "@/components/shared/status";
import { Taka } from "@/components/shared/taka";
import { Toaster } from "@/components/shared/toaster";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { payInvoice } from "@/features/billing/actions";
import { PrintButton } from "@/features/billing/print-button";
import { date, dateTime, money } from "@/lib/catalog";
import { loadAccount } from "@/server/account";

export async function generateMetadata({ params }: PageProps<"/invoice/[id]">): Promise<Metadata> {
  const { id } = await params;
  return { title: `Invoice ${id}` };
}

export default async function Page({ params }: PageProps<"/invoice/[id]">) {
  const { user, data } = await loadAccount();
  const { id } = await params;
  const { invoices, profile } = data;
  const invoice = invoices.find((i) => i.id === id);
  if (!invoice) notFound();
  const balance = invoice.b2b ? data.b2bBalance : data.balance;

  return (
    <main className="mx-auto w-full max-w-3xl px-4 py-8">
      <Toaster />
      <div className="no-print mb-4 flex flex-wrap items-center justify-between gap-2">
        <Button asChild variant="outline"><Link href="/billing"><ArrowLeft /><T>Invoices</T></Link></Button>
        <div className="flex gap-2">
          <Button asChild variant="outline"><a href="/api/export/invoices"><Download /><T>Export CSV</T></a></Button>
          <PrintButton />
        </div>
      </div>

      <Card className="overflow-hidden border-t-8 border-t-primary pt-8 print:border-0 print:shadow-none">
        <CardContent className="space-y-6 sm:px-10">
          <header className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <Logo className="w-40" />
              <p className="mt-2 text-xs text-muted-foreground"><T>Cloud infrastructure in Dhaka & Singapore</T></p>
            </div>
            <div className="space-y-1 text-right">
              <p className="text-xs font-medium text-muted-foreground"><T>Invoice</T></p>
              <p className="font-mono text-xl font-bold">{invoice.id}</p>
              <Status value={invoice.status} />
            </div>
          </header>
          <Separator />
          <dl className="grid gap-6 text-sm sm:grid-cols-2">
            <div>
              <dt className="text-xs font-medium text-muted-foreground"><T>Billed to</T></dt>
              <dd className="mt-1">
                <span className="block font-semibold">{profile.company || user.name}</span>
                <span className="block">{user.name}</span>
                <span className="block text-muted-foreground">{profile.billingEmail || user.email}</span>
                <span className="block text-muted-foreground">{[profile.address, profile.city, profile.country].filter(Boolean).join(", ")}</span>
              </dd>
            </div>
            <div className="sm:text-right">
              <dt className="text-xs font-medium text-muted-foreground"><T>Details</T></dt>
              <dd className="mt-1">
                {([["Issued", date(invoice.date)], ["Due", date(invoice.due)], ["Wallet", invoice.b2b ? "B2B credit" : "Personal wallet"], ["Account", user.email]] as const).map(([label, value]) => (
                  <span key={label} className="block"><span className="text-muted-foreground"><T>{label}</T></span> <T>{value}</T></span>
                ))}
              </dd>
            </div>
          </dl>

          <div className="overflow-hidden rounded-2xl border">
            <Table>
              <TableHeader className="bg-muted/60">
                <TableRow>
                  <TableHead><T>Description</T></TableHead>
                  <TableHead className="text-right max-sm:hidden"><T>Qty</T></TableHead>
                  <TableHead className="text-right max-sm:hidden"><T>Unit price</T></TableHead>
                  <TableHead className="text-right"><T>Amount</T></TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                <TableRow>
                  <TableCell className="whitespace-normal"><b className="block font-medium">{invoice.service}</b><span className="text-xs text-muted-foreground"><T>Recurring hosting · one billing period</T></span></TableCell>
                  <TableCell className="text-right max-sm:hidden">1</TableCell>
                  <TableCell className="text-right max-sm:hidden"><Taka value={invoice.amount - (invoice.lateFee ?? 0)} /></TableCell>
                  <TableCell className="text-right"><Taka value={invoice.amount - (invoice.lateFee ?? 0)} /></TableCell>
                </TableRow>
                {invoice.lateFee && (
                  <TableRow>
                    <TableCell className="whitespace-normal font-medium"><T>Late fee</T></TableCell>
                    <TableCell className="text-right max-sm:hidden">1</TableCell>
                    <TableCell className="text-right max-sm:hidden"><Taka value={invoice.lateFee} /></TableCell>
                    <TableCell className="text-right"><Taka value={invoice.lateFee} /></TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </div>
          <div className="perforation -mx-6 px-6 pt-5 text-right sm:-mx-10 sm:px-10 print:before:hidden print:after:hidden">
            <p className="text-sm text-muted-foreground"><T>Total</T> <Taka value={invoice.amount} className="ml-3 font-mono text-3xl font-bold text-foreground" /></p>
            {invoice.status === "unpaid" && <p className="text-sm font-medium text-destructive"><T>Amount due</T> <Taka value={invoice.amount} className="ml-3" /></p>}
          </div>

          {invoice.status === "unpaid" ? (
            <div className="no-print flex flex-wrap items-center justify-between gap-3 rounded-2xl border bg-muted/50 p-4">
              <div>
                <p className="text-sm font-medium"><T>Pay from your wallet</T></p>
                <p className="text-xs text-muted-foreground"><T>Balance</T> <Taka value={balance} /> <T>· after paying</T> <Taka value={Math.max(balance - invoice.amount, 0)} /></p>
              </div>
              <ActionForm action={payInvoice} hidden={{ id: invoice.id }} submit="Pay invoice" confirm={`Pay ${money(invoice.amount)} for ${invoice.id} from your balance?`} />
            </div>
          ) : invoice.status === "paid" ? (
            <p className="flex items-center gap-2 rounded-lg border border-success/30 bg-success/10 p-4 text-sm font-medium text-success"><CircleCheck className="size-4" /><T>Paid — this invoice is settled.</T></p>
          ) : (
            <p className="rounded-lg border bg-muted/50 p-4 text-sm text-muted-foreground"><T>This invoice was cancelled. No payment is due.</T></p>
          )}

          <footer className="flex flex-wrap justify-between gap-2 border-t pt-4 text-xs text-muted-foreground">
            <p><T>Demo invoice from sample data · issued</T> {dateTime(invoice.date)}</p>
            <p><T>Questions? Open a ticket in the console.</T></p>
          </footer>
        </CardContent>
      </Card>
    </main>
  );
}
