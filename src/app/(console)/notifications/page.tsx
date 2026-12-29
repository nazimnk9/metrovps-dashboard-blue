import type { Metadata } from "next";
import Link from "next/link";
import { cn } from "cn";
import { T } from "@/components/i18n";
import { ActionForm } from "@/components/shared/action-form";
import { EmptyState } from "@/components/shared/empty-state";
import { PageHeader } from "@/components/shared/page-header";
import { SectionCard } from "@/components/shared/section-card";
import { Button } from "@/components/ui/button";
import { markAlerts } from "@/features/platform/actions";
import { alertsFor } from "@/lib/alerts";
import { loadAccount } from "@/server/account";

export const metadata: Metadata = { title: "Notifications" };

export default async function Page() {
  const alerts = alertsFor((await loadAccount()).data);
  const unread = alerts.filter((a) => !a.read);
  return (
    <>
      <PageHeader title="Notifications" description={`${unread.length} unread`}>
        <Button asChild variant="outline"><Link href="/settings"><T>Email preferences</T></Link></Button>
        {unread.length > 0 && <ActionForm action={markAlerts} hidden={{ ids: unread.map((a) => a.id).join("\n") }} submit="Mark all read" />}
      </PageHeader>
      <SectionCard>
        {alerts.length ? (
          <ul className="divide-y">
            {alerts.map((a) => (
              <li key={a.id} className={cn("flex flex-wrap items-center gap-3 py-3 text-sm", a.read ? "text-muted-foreground" : "font-medium")}>
                <span aria-hidden className={cn("size-2 rounded-full", a.read ? "bg-border" : "bg-primary")} />
                <Link href={a.href} className="mr-auto hover:text-primary">{a.text}</Link>
                {!a.read && <ActionForm action={markAlerts} hidden={{ ids: a.id }} submit="Mark read" variant="ghost" small />}
              </li>
            ))}
          </ul>
        ) : <EmptyState><T>You are all caught up.</T></EmptyState>}
      </SectionCard>
    </>
  );
}
