import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { cn } from "cn";
import { T } from "@/components/i18n";
import { ActionForm } from "@/components/shared/action-form";
import { DetailList } from "@/components/shared/detail-list";
import { PageHeader } from "@/components/shared/page-header";
import { SectionCard } from "@/components/shared/section-card";
import { Status } from "@/components/shared/status";
import { Button } from "@/components/ui/button";
import { rateTicket, reopenTicket } from "@/features/platform/actions";
import { closeTicket, replyTicket } from "@/features/support/actions";
import { dateTime } from "@/lib/catalog";
import { backend } from "@/server/backend";
import { loadAccount } from "@/server/account";
import { readSession } from "@/server/session";

export async function generateMetadata({ params }: PageProps<"/support/[id]">): Promise<Metadata> {
  const { id } = await params;
  const userId = await readSession();
  const user = userId ? await backend().getUser(userId) : null;
  const ticket = user ? (await backend().getAccount(user.id)).tickets.find((t) => t.id === id) : undefined;
  return { title: ticket ? `${ticket.id} · ${ticket.subject}` : "Ticket" };
}

export default async function Page({ params }: PageProps<"/support/[id]">) {
  const { data } = await loadAccount();
  const { id } = await params;
  const ticket = data.tickets.find((t) => t.id === id);
  if (!ticket) notFound();
  return (
    <>
      <PageHeader title={ticket.subject} description={`${ticket.id} · ${ticket.department} · ${ticket.priority} priority · ${ticket.service}`}>
        <Status value={ticket.status} />
        <Button asChild variant="outline"><Link href="/support"><ArrowLeft /><T>My Tickets</T></Link></Button>
      </PageHeader>
      <div className="grid items-start gap-4 lg:grid-cols-[minmax(0,1fr)_20rem]">
        <SectionCard title="Conversation" contentClassName="space-y-4">
          <ul className="space-y-4">
            {ticket.messages.map((m, i) => {
              const mine = m.from === "you";
              return (
                <li key={i} className={cn("w-fit max-w-[85%] animate-rise rounded-3xl px-5 py-3.5 text-sm", mine ? "ml-auto rounded-br-md bg-primary text-primary-foreground" : "rounded-bl-md border bg-background/60")}>
                  <p className="mb-1 flex flex-wrap justify-between gap-4 text-xs opacity-80"><b><T>{mine ? "You" : "MetroVPS Support"}</T></b><span>{dateTime(m.at)}</span></p>
                  <p className="break-words whitespace-pre-wrap">{m.body}</p>
                </li>
              );
            })}
          </ul>
          {ticket.status !== "closed" && <div className="border-t pt-4"><ActionForm action={replyTicket} hidden={{ id: ticket.id }} submit="Send reply" reset fields={[{ name: "body", type: "textarea", label: "Your reply", rows: 4 }]} /></div>}
        </SectionCard>
        <SectionCard title="Ticket details" contentClassName="space-y-4">
          <DetailList items={[["Status", <Status key="s" value={ticket.status} />], ["Department", ticket.department], ["Priority", ticket.priority], ["Server", ticket.service], ["Updated", dateTime(ticket.updated)]]} />
          {ticket.status === "closed" ? (
            <div className="space-y-4">
              {ticket.rating ? <p className="text-sm font-medium"><T>Your rating:</T> {ticket.rating} / 5</p> : (
                <ActionForm action={rateTicket} hidden={{ id: ticket.id }} submit="Send rating" fields={[{ name: "rating", type: "select", label: "Rate our help", wide: true, value: "5", options: [5, 4, 3, 2, 1].map((n) => ({ value: String(n), label: `${n} — ${["Poor", "Fair", "Okay", "Good", "Excellent"][n - 1]}` })) }]} />
              )}
              <ActionForm action={reopenTicket} hidden={{ id: ticket.id }} submit="Reopen ticket" variant="ghost" />
            </div>
          ) : <ActionForm action={closeTicket} hidden={{ id: ticket.id }} submit="Close ticket" variant="ghost" confirm="Close this ticket?" />}
        </SectionCard>
      </div>
    </>
  );
}
