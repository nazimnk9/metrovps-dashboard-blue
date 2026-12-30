"use client";
import { useState } from "react";
import { ActionForm } from "@/components/shared/action-form";
import { FormSelect } from "@/components/shared/form-select";
import { useT } from "@/components/i18n";
import { Taka } from "@/components/shared/taka";
import { Label } from "@/components/ui/label";
import { deploy } from "@/features/services/actions";
import { APPLICATIONS, COMMISSION, money, PLANS, priceFor, REGIONS, SYSTEMS } from "@/lib/catalog";
import { round2 } from "@/lib/policy";

const images = [...SYSTEMS.flatMap((s) => s.versions.map((v) => `${s.name} ${v}`)), ...APPLICATIONS];

/** Server order paid from B2B credit at the reseller's own price. */
export function ResellerOrder({ bonus }: { bonus: number }) {
  const t = useT();
  const [planId, setPlan] = useState(PLANS[0]!.id);
  const [cycle, setCycle] = useState<"monthly" | "yearly">("monthly");
  const price = (id: string) => {
    const p = PLANS.find((x) => x.id === id)!;
    return round2(priceFor(p, cycle) * (1 - COMMISSION[p.processor] - bonus));
  };
  return (
    <div className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="grid gap-2"><Label>{t("Plan")}</Label><FormSelect label="Plan" value={planId} onChange={setPlan} options={PLANS.map((p) => ({ value: p.id, label: `${p.name} (${p.processor}) — ${money(price(p.id))}` }))} /></div>
        <div className="grid gap-2"><Label>{t("Billing")}</Label><FormSelect label="Billing" value={cycle} onChange={(v) => setCycle(v as typeof cycle)} options={[{ value: "monthly", label: "monthly" }, { value: "yearly", label: "yearly" }]} /></div>
      </div>
      <p className="text-sm text-muted-foreground">{t("Paid from B2B credit now")}: <Taka value={price(planId)} className="font-semibold text-foreground" /></p>
      <ActionForm action={deploy} hidden={{ reseller: "on", planId, cycle }} submit="Order with B2B credit" confirm="The amount is taken from your B2B credit."
        fields={[
          { name: "region", type: "select", label: "Region", options: REGIONS },
          { name: "os", type: "select", label: "Image", options: images },
          { name: "hostname", label: "Server hostname", placeholder: "client.example.com", wide: true },
        ]} />
    </div>
  );
}
