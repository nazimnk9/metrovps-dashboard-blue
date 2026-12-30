import type { Metadata } from "next";
import Link from "next/link";
import { cn } from "cn";
import { T } from "@/components/i18n";
import { ActionForm } from "@/components/shared/action-form";
import { EmptyState } from "@/components/shared/empty-state";
import { Paged } from "@/components/shared/paged";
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
          <Paged className="relative space-y-3 before:absolute before:top-4 before:bottom-4 before:left-[7px] before:w-1 before:rounded-full before:bg-primary/20">
            {alerts.map((a) => (
              <li key={a.id} className="relative flex items-center gap-4">
                <span aria-hidden className={cn("relative size-[18px] shrink-0 rounded-full border-4", a.read ? "border-muted-foreground/40 bg-card" : "border-primary bg-primary ring-4 ring-primary/20")} />
                <div className={cn("flex min-w-0 flex-1 flex-wrap items-center gap-3 rounded-2xl border bg-background/60 px-4 py-3 text-sm transition-all hover:translate-x-1 hover:border-primary/50", a.read ? "text-muted-foreground" : "font-bold")}>
                <Link href={a.href} className="mr-auto hover:text-primary">{a.text}</Link>
                {!a.read && <ActionForm action={markAlerts} hidden={{ ids: a.id }} submit="Mark read" variant="ghost" small />}
                </div>
              </li>
            ))}
          </Paged>
        ) : <EmptyState><T>You are all caught up.</T></EmptyState>}
      </SectionCard>
    </>
  );
}
