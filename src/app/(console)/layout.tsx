import type { Route } from "next";
import { cookies } from "next/headers";
import { AppHeader } from "@/components/layout/app-header";
import { AppSidebar } from "@/components/layout/app-sidebar";
import { LangToggle, ThemeToggle } from "@/components/layout/preferences";
import type { OwnedLink, Summary } from "@/components/layout/types";
import { Toaster } from "@/components/shared/toaster";
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar";
import { ChatWidget } from "@/features/chat/widget";
import { alertsFor } from "@/lib/alerts";
import { loadAccount } from "@/server/account";

export default async function ConsoleLayout({ children }: { children: React.ReactNode }) {
  const { user, data } = await loadAccount();
  const unpaid = data.invoices.filter((i) => i.status === "unpaid");
  const summary: Summary = {
    servers: data.services.length,
    online: data.services.filter((x) => x.status === "running").length,
    tickets: data.tickets.filter((t) => t.status !== "closed").length,
    due: unpaid.reduce((sum, i) => sum + i.amount, 0),
    balance: data.balance, b2bBalance: data.b2bBalance, twoFactor: data.twoFactor.enabled,
  };
  const alerts = alertsFor(data).filter((x) => !x.read);
  const owned: OwnedLink[] = [
    ...data.services.map((s) => ({ href: `/servers/${s.id}` as Route, label: `${s.hostname} · ${s.ip}` })),
    ...data.domains.map((d) => ({ href: "/domains" as Route, label: d.name })),
    ...data.resources.map((r) => ({ href: `/cloud/${r.kind}` as Route, label: `${r.name} · ${r.kind}` })),
    ...data.volumes.map((v) => ({ href: "/volumes" as Route, label: v.name })),
    ...data.tickets.map((t) => ({ href: `/support/${t.id}` as Route, label: `${t.id} · ${t.subject}` })),
  ];
  const jar = await cookies();
  const lang = jar.get("lang")?.value === "bn" ? "bn" : "en";

  return (
    <SidebarProvider defaultOpen={jar.get("sidebar_state")?.value !== "false"}>
      <Toaster />
      <AppSidebar user={user} summary={summary} unread={alerts.length} />
      {/* min-w-0 lets wide tables scroll inside the inset instead of widening the page. */}
      <SidebarInset className="min-w-0">
        <AppHeader user={user} summary={summary} alerts={alerts} owned={owned} preferences={<><LangToggle lang={lang} /><ThemeToggle /></>} />
        <div className="w-full px-4 pt-2 pb-24 2xl:px-6">{children}</div>
      </SidebarInset>
      <ChatWidget messages={data.chat} />
    </SidebarProvider>
  );
}
