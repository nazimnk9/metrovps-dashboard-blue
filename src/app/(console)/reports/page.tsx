import type { Metadata } from "next";
import { Download } from "lucide-react";
import { T } from "@/components/i18n";
import { PageHeader } from "@/components/shared/page-header";
import { loadAccount } from "@/server/account";

export const metadata: Metadata = { title: "Reports & Export" };

export default async function Page() {
  const { data } = await loadAccount();
  const reports = [
    ["services", "Servers", `${data.services.length} rows`, "CSV"], ["resources", "Products", `${data.resources.length} rows`, "CSV"],
    ["invoices", "Invoices", `${data.invoices.length} rows`, "CSV"], ["ledger", "B2B ledger", `${data.ledger.length} rows`, "CSV"],
    ["domains", "Domains", `${data.domains.length} rows`, "CSV"], ["activity", "Activity log", `${data.activity.length} rows`, "CSV"],
    ["account", "Full account copy", "Everything except passwords and keys", "JSON"],
  ] as const;
  return (
    <>
      <PageHeader title="Reports and export" description="Download your data at any time." />
      <ul className="grid gap-4 md:grid-cols-2 2xl:grid-cols-3">
        {reports.map(([kind, title, note, format], i) => (
          <li key={kind} className="animate-rise" style={{ animationDelay: `${i * 50}ms` }}>
            <a href={`/api/export/${kind}`} className="group flex h-full items-stretch overflow-hidden rounded-3xl border bg-card shadow-soft transition-all hover:-translate-y-1 hover:border-primary hover:shadow-lift">
              <span className="grid w-24 shrink-0 place-items-center bg-accent font-mono text-sm font-bold text-primary transition-colors group-hover:bg-primary group-hover:text-primary-foreground">{format}</span>
              <span className="min-w-0 flex-1 border-l-2 border-dashed p-5">
                <b className="block font-display text-base"><T>{title}</T></b>
                <span className="block text-xs text-muted-foreground"><T>{note}</T></span>
                <span className="mt-3 inline-flex items-center gap-2 text-sm font-bold text-primary"><Download className="size-4 transition-transform group-hover:translate-y-0.5" /><T>Download</T></span>
              </span>
            </a>
          </li>
        ))}
      </ul>
    </>
  );
}
