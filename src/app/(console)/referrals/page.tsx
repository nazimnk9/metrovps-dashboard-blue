import type { Metadata } from "next";
import { CircleCheck, Clock, Percent, User, Wallet } from "lucide-react";
import { T } from "@/components/i18n";
import { CopyButton } from "@/components/shared/copy-button";
import { PageHeader } from "@/components/shared/page-header";
import { SectionCard } from "@/components/shared/section-card";
import { StatGrid } from "@/components/shared/stat-grid";
import { Taka } from "@/components/shared/taka";
import { Input } from "@/components/ui/input";
import { REFERRAL } from "@/lib/policy";
import { loadAccount } from "@/server/account";
import { backend } from "@/server/backend";

export const metadata: Metadata = { title: "Refer & Earn" };

export default async function Page() {
  const { user } = await loadAccount();
  const summary = await backend().getReferralSummary(user.id);
  const link = `https://metrovps.com/register?ref=${user.id}`;
  return (
    <>
      <PageHeader title="Refer and earn" description="Share your link and earn wallet credit on what your referrals pay." />
      <StatGrid items={[
        { label: "Sign-ups", value: summary.signUps, icon: User },
        { label: "Paying customers", value: summary.paying, icon: CircleCheck },
        { label: "Earned", value: <Taka value={summary.earned} />, icon: Wallet },
        { label: "Pending", value: <Taka value={summary.pending} />, icon: Clock },
        { label: "Commission", value: `${REFERRAL.rate * 100}%`, icon: Percent },
      ]} />
      <SectionCard title="Your referral link">
        <div className="flex flex-wrap gap-2"><Input readOnly value={link} aria-label="Referral link" className="min-w-0 flex-1 font-mono" /><CopyButton value={link} /></div>
        <ol className="relative mt-8 grid gap-4 before:absolute before:top-5 before:right-[16%] before:left-[16%] before:h-1.5 before:rounded-full before:bg-primary/25 max-md:before:hidden md:grid-cols-3">
          {["Share your link", "Your friend orders a server", "Credit lands in your wallet"].map((step, i) => (
            <li key={step} className="relative flex flex-col items-center gap-3 text-center"><span className="grid size-11 place-items-center rounded-full border-4 border-primary bg-card font-mono font-bold text-primary">{i + 1}</span><p className="text-sm font-bold"><T>{step}</T></p></li>
          ))}
        </ol>
        <p className="mt-4 text-xs text-muted-foreground"><T>Commission is paid on invoices in the first year, and reaches your wallet after a 30 day hold.</T></p>
      </SectionCard>
    </>
  );
}
