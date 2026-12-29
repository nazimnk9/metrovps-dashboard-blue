import type { Metadata } from "next";
import { Download } from "lucide-react";
import { T } from "@/components/i18n";
import { PageHeader } from "@/components/shared/page-header";
import { SectionCard } from "@/components/shared/section-card";
import { Button } from "@/components/ui/button";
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
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {reports.map(([kind, title, note, format]) => (
          <SectionCard key={kind} title={title} description={note}>
            <Button asChild variant="outline"><a href={`/api/export/${kind}`}><Download /><T>Download</T> {format}</a></Button>
          </SectionCard>
        ))}
      </div>
    </>
  );
}
