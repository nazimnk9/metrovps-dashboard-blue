"use client";
import { useState } from "react";
import { useT } from "@/components/i18n";
import { Flag } from "@/components/shared/flag";
import { FormSelect } from "@/components/shared/form-select";
import { Specs } from "@/components/shared/specs";
import { Status } from "@/components/shared/status";
import { Taka } from "@/components/shared/taka";
import { Button } from "@/components/ui/button";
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
            <article key={`${plan.id}-${r}`} className="group flex flex-col overflow-hidden rounded-3xl border bg-card shadow-soft transition-all hover:-translate-y-1 hover:border-primary hover:shadow-lift">
              <header className="flex items-start justify-between gap-2 bg-accent px-5 py-4">
                <div>
                  <h3 className="text-base font-bold">{plan.name}</h3>
                  <p className="flex items-center gap-1.5 text-xs text-muted-foreground"><Flag region={r} className="h-3 w-5" />{r} · {plan.processor}</p>
                </div>
                {isPreorder(r, plan.processor) && <Status value="pre-order" />}
              </header>
              <div className="flex-1 space-y-4 p-5">
                <Specs plan={plan} disk="SSD" />
                <p className="rounded-full bg-success/12 py-1.5 text-center text-xs font-bold text-success">{t("Save")} <Taka value={plan.monthly * off} /> {t("/ month")}</p>
              </div>
              <footer className="perforation px-5 py-4">
                <p className="eyebrow">{t("Your price / month")}</p>
                <p className="flex flex-wrap items-baseline gap-x-2"><Taka value={priceFor(plan, "monthly") * (1 - off)} className="font-mono text-3xl font-bold" /><s className="text-sm text-muted-foreground">{money(plan.monthly)}</s></p>
                <p className="flex flex-wrap gap-x-2 text-sm"><span className="text-muted-foreground">{t("Yearly")}</span><Taka value={priceFor(plan, "yearly") * (1 - off)} className="font-bold" /><s className="text-muted-foreground">{money(priceFor(plan, "yearly"))}</s></p>
              </footer>
            </article>
          );
        })}
      </div>
    </>
  );
}
