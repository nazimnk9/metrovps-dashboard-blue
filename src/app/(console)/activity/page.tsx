import type { Metadata, Route } from "next";
import Link from "next/link";
import { CreditCard, Download, Globe, Network, Server, Shield, Ticket, User, type LucideIcon } from "lucide-react";
import { T } from "@/components/i18n";
import { DataTable } from "@/components/shared/data-table";
import { PageHeader } from "@/components/shared/page-header";
import { SectionCard } from "@/components/shared/section-card";
import { Button } from "@/components/ui/button";
import { dateTime } from "@/lib/catalog";
import type { ActivityKind } from "@/lib/types";
import { loadAccount } from "@/server/account";

export const metadata: Metadata = { title: "Activity Log" };

const KIND: Record<ActivityKind, LucideIcon> = { server: Server, billing: CreditCard, domain: Globe, dns: Network, security: Shield, support: Ticket, account: User };

export default async function Page() {
  const { activity } = (await loadAccount()).data;
  return (
    <>
      <PageHeader title="Activity log" description="Every change on your account. Filter by area or search.">
        <Button asChild variant="outline"><a href="/api/export/activity"><Download /><T>Export CSV</T></a></Button>
      </PageHeader>
      <SectionCard>
        <DataTable name="activity" empty="No activity yet." columns={["Event", "Detail", "When", "Open"]} rows={activity.map((e) => {
          const Icon = KIND[e.kind];
          return {
            key: e.id, tag: e.kind, search: `${e.action} ${e.detail} ${e.kind}`, sort: [e.action, e.detail, e.at, ""],
            cells: [
              <span key="a" className="flex items-center gap-3"><span className="grid size-8 shrink-0 place-items-center rounded-md bg-muted text-muted-foreground"><Icon className="size-4" /></span><b className="font-medium">{e.action}</b></span>,
              e.detail, dateTime(e.at), e.href ? <Link key="o" href={e.href as Route} className="font-medium text-primary hover:underline"><T>Open</T></Link> : "—",
            ],
          };
        })} />
      </SectionCard>
    </>
  );
}
