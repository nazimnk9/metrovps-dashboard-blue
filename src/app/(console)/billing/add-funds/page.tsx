import type { Metadata } from "next";
import { Briefcase, Wallet } from "lucide-react";
import { ActionForm } from "@/components/shared/action-form";
import { DetailList } from "@/components/shared/detail-list";
import { PageHeader } from "@/components/shared/page-header";
import { SectionCard } from "@/components/shared/section-card";
import { StatGrid } from "@/components/shared/stat-grid";
import { Taka } from "@/components/shared/taka";
import { addFunds, setAutoApply } from "@/features/billing/actions";
import { redeemVoucher } from "@/features/resources/actions";
import { LIMITS, money } from "@/lib/catalog";
import { loadAccount } from "@/server/account";

export const metadata: Metadata = { title: "Add Funds" };

export default async function Page() {
  const { data } = await loadAccount();
  return (
    <>
      <PageHeader title="Add Funds" description="Top up your personal or B2B wallet to pay invoices instantly." />
      <StatGrid items={[
        { label: "Current account balance", value: <Taka value={data.balance} />, icon: Wallet },
        { label: "B2B balance", value: <Taka value={data.b2bBalance} />, icon: Briefcase },
      ]} />
      <div className="grid items-start gap-4 lg:grid-cols-[minmax(0,1fr)_22rem]">
        <SectionCard title="Top up your balance" description="Deposits are final and cannot be withdrawn or refunded.">
          <ActionForm action={addFunds} submit="Add funds" fields={[
            { name: "wallet", type: "radio", label: "Deposit to", wide: true, options: [{ value: "personal", label: "Personal", amount: data.balance }, { value: "b2b", label: "B2B", amount: data.b2bBalance }] },
            { name: "amount", quick: [500, 1000, 2000, 5000], type: "number", label: "Amount (BDT)", value: String(LIMITS.minDeposit), wide: true, hint: `Minimum ${money(LIMITS.minDeposit)} · Maximum ${money(LIMITS.maxDeposit)}` },
          ]} />
        </SectionCard>
        <div className="space-y-4">
          <SectionCard title="Deposit limits">
            <DetailList items={[["Minimum deposit", <Taka key="a" value={LIMITS.minDeposit} />], ["Maximum deposit", <Taka key="b" value={LIMITS.maxDeposit} />], ["Maximum balance", <Taka key="c" value={LIMITS.maxBalance} />]]} />
          </SectionCard>
          <SectionCard title="Redeem a voucher" description="Demo code: DEMO500">
            <ActionForm action={redeemVoucher} submit="Redeem" reset fields={[{ name: "code", label: "Voucher code", wide: true }]} />
          </SectionCard>
          <SectionCard title="Auto apply credit" description="Pay due invoices from your credit automatically">
            <ActionForm key={String(data.autoApplyCredit)} action={setAutoApply} submit="Save setting" fields={[{ name: "enabled", type: "toggle", label: "Automatic invoice payments", checked: data.autoApplyCredit }]} />
          </SectionCard>
        </div>
      </div>
    </>
  );
}
