"use client";
import { useState } from "react";
import { useT } from "@/components/i18n";
import { Flag } from "@/components/shared/flag";
import { FormSelect } from "@/components/shared/form-select";
import { Specs } from "@/components/shared/specs";
import { Status } from "@/components/shared/status";
import { Taka } from "@/components/shared/taka";
import { Button } from "@/components/ui/button";
import { Card, CardAction, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { COMMISSION, isPreorder, money, PLANS, priceFor, REGIONS } from "@/lib/catalog";

export function ResellerPricing({ bonus }: { bonus: number }) {
  const t = useT();
  const [region, setRegion] = useState("");
  const [processor, setProcessor] = useState("");
  const offers = [...PLANS]
    .sort((a, b) => a.name.localeCompare(b.name))
    .flatMap((plan) => REGIONS.map((r) => ({ plan, region: r })))
    .filter((o) => (!region || o.region === region) && (!processor || o.plan.processor === processor));
  return (
    <>
      <div className="mb-4 flex flex-wrap items-center gap-2">
        <FormSelect label="Region" className="w-44" value={region} onChange={setRegion} options={[{ value: "", label: "All Regions" }, ...REGIONS.map((v) => ({ value: v, label: v }))]} />
        <FormSelect label="Processor" className="w-44" value={processor} onChange={setProcessor} options={[{ value: "", label: "All Processors" }, ...["Intel", "AMD"].map((v) => ({ value: v, label: v }))]} />
        <Button type="button" variant="ghost" onClick={() => { setRegion(""); setProcessor(""); }}>{t("Reset")}</Button>
        <p className="ml-auto text-sm text-muted-foreground">{offers.length} {t("offers")}</p>
      </div>
      <div className="grid grid-cols-[repeat(auto-fill,minmax(min(100%,16rem),1fr))] gap-4">
        {offers.map(({ plan, region: r }) => {
          const off = COMMISSION[plan.processor] + bonus;
          return (
            <Card key={`${plan.id}-${r}`} className="gap-4">
              <CardHeader>
                <CardTitle>{plan.name}</CardTitle>
                <CardDescription className="flex items-center gap-1.5"><Flag region={r} className="h-3 w-5" />{r} · {plan.processor}</CardDescription>
                {isPreorder(r, plan.processor) && <CardAction><Status value="pre-order" /></CardAction>}
              </CardHeader>
              <CardContent className="space-y-3">
                <div>
                  <p className="text-xs text-muted-foreground">{t("Your price / month")}</p>
                  <p className="flex flex-wrap items-baseline gap-x-2"><Taka value={priceFor(plan, "monthly") * (1 - off)} className="text-2xl font-bold" /><s className="text-sm text-muted-foreground">{money(plan.monthly)}</s></p>
                  <p className="flex flex-wrap gap-x-2 text-sm"><span className="text-muted-foreground">{t("Yearly")}</span><Taka value={priceFor(plan, "yearly") * (1 - off)} className="font-medium" /><s className="text-muted-foreground">{money(priceFor(plan, "yearly"))}</s></p>
                </div>
                <Separator />
                <Specs plan={plan} disk="SSD" />
                <p className="rounded-md bg-success/10 py-2 text-center text-sm font-medium text-success">{t("Save")} <Taka value={plan.monthly * off} /> {t("/ month")}</p>
              </CardContent>
            </Card>
          );
        })}
      </div>
    </>
  );
}
