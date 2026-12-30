import type { Metadata } from "next";
import Link from "next/link";
import { CreditCard, LifeBuoy, Pencil, PlusCircle, Receipt, Server, Wallet } from "lucide-react";
import { T } from "@/components/i18n";
import { PageHeader } from "@/components/shared/page-header";
import { PageTabs } from "@/components/shared/page-tabs";
import { StatGrid } from "@/components/shared/stat-grid";
import { Taka } from "@/components/shared/taka";
import { Button } from "@/components/ui/button";
import { locate } from "@/config/lines";
import { NAV } from "@/config/nav";
import { Hub } from "@/features/dashboard/hub";
import { Inventory } from "@/features/dashboard/inventory";
import { ActivityPanel, FleetPanel, HealthPanel, RenewalsPanel, SpendPanel, type HealthItem } from "@/features/dashboard/panels";
import { countsFor } from "@/lib/counts";
import { dueWithin } from "@/lib/format";
import { loadAccount } from "@/server/account";

export const metadata: Metadata = { title: "Dashboard" };

export default async function Page() {
  const { user, data } = await loadAccount();
  const soon = data.services.filter((s) => dueWithin(s.nextDue, 30)).sort((a, b) => a.nextDue.localeCompare(b.nextDue));
  // Paid invoices per month, last six months.
  const months = Array.from({ length: 6 }, (_, i) => {
    const d = new Date();
    d.setUTCDate(1);
    d.setUTCMonth(d.getUTCMonth() - (5 - i));
    const key = d.toISOString().slice(0, 7);
    return { label: d.toLocaleString("en-US", { month: "short", timeZone: "UTC" }), total: data.invoices.filter((x) => x.status === "paid" && x.date.startsWith(key)).reduce((n, x) => n + x.amount, 0) };
  });
  const hour = Number(new Intl.DateTimeFormat("en-GB", { hour: "2-digit", hourCycle: "h23", timeZone: "Asia/Dhaka" }).format(new Date()));
  const hello = hour < 12 ? "Good morning" : hour < 17 ? "Good afternoon" : "Good evening";
  const uncovered = data.services.filter((s) => !s.snapshots.length).length;
  const health: HealthItem[] = [
    { label: "Account verification", note: data.verification.email && data.verification.mobile ? "Done" : "Verify", good: data.verification.email && data.verification.mobile, href: "/verification" },
    { label: "Two-factor sign-in", note: data.twoFactor.enabled ? "On" : "Set up", good: data.twoFactor.enabled, href: "/security/2fa" },
    { label: "Server backups", note: uncovered ? `${uncovered} missing` : "Covered", good: !uncovered, href: "/backups" },
    { label: "Firewalls", note: data.services.every((s) => s.firewallId) ? "Applied" : "Review", good: data.services.every((s) => s.firewallId), href: "/firewalls" },
    { label: "SSH key", note: data.sshKeys.length ? "Added" : "Add one", good: data.sshKeys.length > 0, href: "/security/ssh-keys" },
  ];
  const due = data.invoices.filter((i) => i.status === "unpaid").reduce((n, i) => n + i.amount, 0);
  const online = data.services.filter((s) => s.status === "running").length;

  return (
    <>
      <PageHeader title={`${hello}, ${user.name.split(" ")[0]}`} description="Dashboard">
        <Button asChild variant="outline"><Link href="/support/new"><LifeBuoy /><T>Get help</T></Link></Button>
        <Button asChild variant="outline"><Link href="/billing/add-funds"><CreditCard /><T>Add funds</T></Link></Button>
        <Button asChild><Link href="/deploy"><PlusCircle /><T>Order server</T></Link></Button>
      </PageHeader>

      <nav aria-label="Pinned pages" className="mb-5 flex items-center gap-2 overflow-x-auto pt-1 pb-2">
        <span className="eyebrow shrink-0"><T>Pinned</T></span>
        {NAV.filter((n) => data.pins.includes(n.href)).map((n) => {
          const { line } = locate(n.href);
          return (
            <Link key={n.href} href={n.href} data-line={line.key} className="group flex shrink-0 items-center gap-2 rounded-full border bg-card py-1.5 pr-4 pl-1.5 text-sm font-semibold shadow-soft transition-all hover:-translate-y-0.5 hover:border-primary">
              <span className="grid size-7 place-items-center rounded-full bg-accent text-primary transition-colors group-hover:bg-primary group-hover:text-primary-foreground"><n.icon className="size-3.5" /></span>
              <T>{n.label}</T>
            </Link>
          );
        })}
        <Button asChild variant="ghost" size="sm" className="shrink-0 text-primary"><Link href="/all"><Pencil /><T>Edit pins</T></Link></Button>
      </nav>

      <PageTabs tabs={[
        { label: "Overview", content: (
          <div className="space-y-4">
            <StatGrid items={[
              { label: "Wallet", value: <Taka value={data.balance} />, icon: Wallet, note: "Personal wallet" },
              { label: "B2B credit", value: <Taka value={data.b2bBalance} />, icon: CreditCard, note: "Reseller wallet" },
              { label: "Due now", value: <Taka value={due} />, icon: Receipt, tone: due ? "danger" : "success", note: due ? "Unpaid invoices" : "Nothing outstanding" },
              { label: "Servers online", value: `${online}/${data.services.length}`, icon: Server, tone: online === data.services.length ? "success" : "warning" },
            ]} />
            <div className="grid gap-4 xl:grid-cols-12">
              <FleetPanel services={data.services} className="xl:col-span-8" />
              <HealthPanel health={health} className="xl:col-span-4" />
              <SpendPanel months={months} className="xl:col-span-8" />
              <RenewalsPanel soon={soon} className="xl:col-span-4" />
              <ActivityPanel entries={data.activity.slice(0, 5)} className="xl:col-span-12" />
            </div>
          </div>
        ) },
        { label: "All services", content: <Hub counts={countsFor(data)} pins={data.pins} /> },
        { label: "Inventory", content: <Inventory data={data} /> },
      ]} />
    </>
  );
}
