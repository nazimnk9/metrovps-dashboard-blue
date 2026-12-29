import type { Metadata } from "next";
import { Briefcase, Wallet } from "lucide-react";
import { ActionForm } from "@/components/shared/action-form";
import { PageHeader } from "@/components/shared/page-header";
import { SectionCard } from "@/components/shared/section-card";
import { StatGrid } from "@/components/shared/stat-grid";
import { Taka } from "@/components/shared/taka";
import { transferCredit } from "@/features/billing/actions";
import { loadAccount } from "@/server/account";

export const metadata: Metadata = { title: "Transfer Credit" };

export default async function Page() {
  const { data } = await loadAccount();
  return (
    <>
      <PageHeader title="Transfer Credit" description="Move credit between your personal and B2B wallets instantly." />
      <StatGrid items={[
        { label: "Personal Account Balance", value: <Taka value={data.balance} />, icon: Wallet },
        { label: "B2B Account Balance", value: <Taka value={data.b2bBalance} />, icon: Briefcase },
      ]} />
      <SectionCard title="New transfer" description="Transfers are instant and free. The amount cannot exceed the available balance of the source wallet.">
        <ActionForm action={transferCredit} submit="Transfer Credit" reset fields={[
          { name: "from", type: "radio", label: "Transfer Direction", wide: true, options: [{ value: "personal", label: "Personal → B2B" }, { value: "b2b", label: "B2B → Personal" }] },
          { name: "amount", quick: [100, 500, 1000], type: "number", label: "Amount to Transfer (BDT)", placeholder: "Enter amount", wide: true, hint: "Any positive amount up to the source wallet's available balance." },
        ]} />
      </SectionCard>
    </>
  );
}
