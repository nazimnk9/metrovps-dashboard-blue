import type { Metadata } from "next";
import { CircleCheck, Percent, User, Wallet } from "lucide-react";
import { T } from "@/components/i18n";
import { CopyButton } from "@/components/shared/copy-button";
import { PageHeader } from "@/components/shared/page-header";
import { SectionCard } from "@/components/shared/section-card";
import { StatGrid } from "@/components/shared/stat-grid";
import { Taka } from "@/components/shared/taka";
import { Input } from "@/components/ui/input";
import { loadAccount } from "@/server/account";

export const metadata: Metadata = { title: "Refer & Earn" };

export default async function Page() {
  const { user } = await loadAccount();
  const link = `https://metrovps.com/?ref=${user.id}`;
  return (
    <>
      <PageHeader title="Refer and earn" description="Share your link and earn wallet credit. The programme figures below are sample data." />
      <StatGrid items={[
        { label: "Sign-ups", value: 0, icon: User },
        { label: "Paying customers", value: 0, icon: CircleCheck },
        { label: "Earned", value: <Taka value={0} />, icon: Wallet },
        { label: "Commission", value: "10%", icon: Percent },
      ]} />
      <SectionCard title="Your referral link">
        <div className="flex flex-wrap gap-2"><Input readOnly value={link} aria-label="Referral link" className="min-w-0 flex-1 font-mono" /><CopyButton value={link} /></div>
        <ol className="mt-6 grid gap-4 md:grid-cols-3">
          {["Share your link", "Your friend orders a server", "Credit lands in your wallet"].map((step, i) => (
            <li key={step} className="rounded-lg border p-4"><span className="grid size-8 place-items-center rounded-full bg-primary text-sm font-semibold text-primary-foreground">{i + 1}</span><p className="mt-3 text-sm font-medium"><T>{step}</T></p></li>
          ))}
        </ol>
      </SectionCard>
    </>
  );
}
