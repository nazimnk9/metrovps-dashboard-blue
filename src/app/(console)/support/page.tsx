import type { Metadata } from "next";
import Link from "next/link";
import { PlusCircle } from "lucide-react";
import { T } from "@/components/i18n";
import { PageHeader } from "@/components/shared/page-header";
import { Button } from "@/components/ui/button";
import { TicketList } from "@/features/support/ticket-list";
import { loadAccount } from "@/server/account";

export const metadata: Metadata = { title: "My Tickets" };

export default async function Page() {
  const { tickets } = (await loadAccount()).data;
  return (
    <>
      <PageHeader title="Support Tickets" description="Track conversations with our team and open new requests.">
        <Button asChild><Link href="/support/new"><PlusCircle /><T>Open Ticket</T></Link></Button>
      </PageHeader>
      <TicketList tickets={tickets} />
    </>
  );
}
