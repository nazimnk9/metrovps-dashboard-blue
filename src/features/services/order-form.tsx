"use client";
import Link from "next/link";
import { useActionState, useState } from "react";
import { Check } from "lucide-react";
import { cn } from "cn";
import { useT } from "@/components/i18n";
import { Flag } from "@/components/shared/flag";
import { FieldError, Notice, SubmitButton } from "@/components/shared/form-feedback";
import { FormSelect } from "@/components/shared/form-select";
import { SectionCard } from "@/components/shared/section-card";
import { Specs } from "@/components/shared/specs";
import { Taka } from "@/components/shared/taka";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { APPLICATIONS, isPreorder, PLANS, priceFor, REGIONS, SYSTEMS } from "@/lib/catalog";
import { COUPONS } from "@/lib/policy";
import type { Cycle, Processor, Region, SshKey } from "@/lib/types";
import { deploy } from "./actions";

const PER: Record<Cycle, string> = { hourly: "/hr", monthly: "/mo", yearly: "/yr" };
const tile = "cursor-pointer rounded-lg border bg-card text-left transition-colors outline-none hover:border-primary/50 focus-visible:ring-[3px] focus-visible:ring-ring/50";
const on = "border-primary bg-accent ring-1 ring-primary";

function Segment<V extends string>({ value, options, onChange }: { value: V; options: readonly V[]; onChange: (v: V) => void }) {
  const t = useT();
  return (
    <Tabs value={value} onValueChange={(v) => onChange(v as V)}>
      <TabsList>{options.map((o) => <TabsTrigger key={o} value={o} className="px-3 capitalize">{t(o)}</TabsTrigger>)}</TabsList>
    </Tabs>
  );
}

function Mark({ picked }: { picked: boolean }) {
  return (
    <span aria-hidden className={cn("grid size-4 shrink-0 place-items-center rounded-full border", picked ? "border-primary bg-primary text-primary-foreground" : "text-transparent")}>
      <Check className="size-3" />
    </span>
  );
}

export function OrderForm({ sshKeys, hostname: suggested }: { sshKeys: SshKey[]; hostname: string }) {
  const t = useT();
  const [state, action] = useActionState(deploy, {});
  const [region, setRegion] = useState<Region>("Bangladesh");
  const [processor, setProcessor] = useState<Processor>("Intel");
  const [cycle, setCycle] = useState<Cycle>("monthly");
  const [planId, setPlan] = useState("");
  const [tab, setTab] = useState<"Operating System" | "Applications">("Operating System");
  const [image, setImage] = useState("AlmaLinux 8 Minimal");
  const [hostname, setHostname] = useState(suggested);
  const [coupon, setCoupon] = useState("");
  const [applied, setApplied] = useState("");
  const [sshKey, setSshKey] = useState("");
  const plan = PLANS.find((p) => p.id === planId && p.processor === processor);
  const subtotal = plan ? priceFor(plan, cycle) : 0;
  const found = COUPONS.find((c) => c.code === applied);
  const discount = subtotal * (found?.percent ?? 0);
  const error = (k: string) => <FieldError message={state.errors?.[k]?.[0]} />;

  return (
    <form action={action} noValidate className="grid items-start gap-4 xl:grid-cols-[minmax(0,1fr)_20rem]">
      {Object.entries({ region, planId: plan?.id ?? "", cycle, os: image, hostname, coupon: applied, sshKeyId: sshKey }).map(([k, v]) => <input key={k} type="hidden" name={k} value={v} />)}

      <div className="min-w-0 space-y-4">
        <SectionCard title="1. Region">
          <div className="grid gap-3 sm:grid-cols-2">
            {REGIONS.map((r) => (
              <button type="button" key={r} aria-pressed={region === r} onClick={() => setRegion(r)} className={cn(tile, "flex items-center gap-3 p-4", region === r && on)}>
                <Flag region={r} className="h-6 w-10" />
                <span className="min-w-0 flex-1">
                  <span className="block text-sm font-medium">{r}</span>
                  <span className="block truncate text-xs text-muted-foreground">{t(r === "Bangladesh" ? "Dhaka · local peering" : "Singapore · APAC edge")}</span>
                </span>
                <Mark picked={region === r} />
              </button>
            ))}
          </div>
        </SectionCard>

        <SectionCard title="2. Select plan" contentClassName="space-y-4">
          <div className="flex flex-wrap gap-3">
            <Segment value={processor} options={["Intel", "AMD"]} onChange={setProcessor} />
            <Segment value={cycle} options={["hourly", "monthly", "yearly"]} onChange={setCycle} />
          </div>
          <div className="grid gap-3 sm:grid-cols-2 2xl:grid-cols-3">
            {PLANS.filter((p) => p.processor === processor).map((p) => {
              const picked = plan?.id === p.id;
              return (
                <button type="button" key={p.id} aria-pressed={picked} onClick={() => setPlan(p.id)} className={cn(tile, "flex flex-col gap-3 p-4", picked && on)}>
                  <span className="flex w-full items-center gap-2">
                    <span className="text-sm font-semibold">{p.name}</span>
                    {p.popular && <Badge>{t("Popular")}</Badge>}
                    {isPreorder(region, processor) && <Badge variant="outline" className="border-warning/40 text-warning">{t("Pre-order")}</Badge>}
                    <span className="ml-auto"><Mark picked={picked} /></span>
                  </span>
                  <span><Taka value={priceFor(p, cycle)} className="text-2xl font-bold" /><span className="text-xs text-muted-foreground">{PER[cycle]}</span></span>
                  <Separator />
                  <Specs plan={p} disk="NVMe" />
                </button>
              );
            })}
          </div>
          {error("planId")}
        </SectionCard>

        <SectionCard title="3. Operating system / application" description={image} contentClassName="space-y-4">
          <Segment value={tab} options={["Operating System", "Applications"]} onChange={setTab} />
          <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
            {tab === "Operating System"
              ? SYSTEMS.map((s) => {
                  const picked = s.versions.find((v) => image === `${s.name} ${v}`);
                  return (
                    <div key={s.name} className={cn("space-y-2 rounded-lg border p-3 text-center", picked && on)}>
                      <button type="button" onClick={() => setImage(`${s.name} ${s.versions[0]}`)} className="block w-full">
                        <span className={cn("mx-auto mb-1.5 grid size-8 place-items-center rounded-md bg-muted text-xs font-semibold", picked && "bg-primary text-primary-foreground")}>{s.name[0]}</span>
                        <span className="text-sm font-medium">{s.name}</span>
                      </button>
                      <FormSelect size="sm" label={`${s.name} version`} className="bg-background" value={picked ?? s.versions[0]} options={s.versions} onChange={(v) => setImage(`${s.name} ${v}`)} />
                    </div>
                  );
                })
              : APPLICATIONS.map((a) => (
                  <button type="button" key={a} aria-pressed={image === a} onClick={() => setImage(a)} className={cn(tile, "flex items-center justify-center gap-2 p-4 text-center text-sm font-medium", image === a && on)}>
                    <Mark picked={image === a} />{a}
                  </button>
                ))}
          </div>
          {error("os")}
        </SectionCard>

        <SectionCard title="4. Server details" contentClassName="grid gap-4 sm:grid-cols-2">
          <div className="grid content-start gap-2">
            <Label htmlFor="hostname-text">{t("Server hostname")}</Label>
            <Input id="hostname-text" value={hostname} onChange={(e) => setHostname(e.target.value)} />
            {error("hostname")}
          </div>
          <div className="grid content-start gap-2">
            <Label>{t("SSH key to install (optional)")}</Label>
            <FormSelect label="SSH key to install" value={sshKey} onChange={setSshKey} options={[{ value: "", label: "None" }, ...sshKeys.map((k) => ({ value: k.id, label: k.name }))]} />
            <Link href="/security/ssh-keys" className="text-xs font-medium text-primary hover:underline">{t("Manage SSH keys")}</Link>
          </div>
        </SectionCard>
      </div>

      <SectionCard title="Order summary" className="xl:sticky xl:top-20" contentClassName="space-y-4">
        <dl className="space-y-2 text-sm">
          {([["Plan", plan?.name ?? t("Pick a plan")], ["Region", region], ["Billing", cycle], ["Image", image], ["Hostname", hostname || t("no hostname")]] as const).map(([label, value]) => (
            <div key={label} className="flex justify-between gap-3"><dt className="text-muted-foreground">{t(label)}</dt><dd className="min-w-0 truncate font-medium">{value}</dd></div>
          ))}
        </dl>
        <Separator />
        <div className="flex gap-2">
          <Input value={coupon} onChange={(e) => setCoupon(e.target.value.toUpperCase())} placeholder="Coupon: DEMO10" aria-label={t("Coupon code")} className="font-mono uppercase" />
          <Button type="button" variant="outline" onClick={() => setApplied(coupon.trim())}>{t("Apply")}</Button>
        </div>
        {applied && !found && <p className="text-xs font-medium text-destructive">{t("That coupon is not valid.")}</p>}
        {discount > 0 && <p className="flex justify-between text-sm text-success"><span>{t("You save")}</span><Taka value={discount} /></p>}
        <p className="flex items-baseline justify-between"><span className="text-sm text-muted-foreground">{t("Total")}</span><span className="text-3xl font-bold">{plan ? <Taka value={subtotal - discount} /> : "—"}</span></p>
        <Notice state={state} />
        {plan ? <SubmitButton size="lg" className="w-full">{t("Deploy now")}</SubmitButton> : <Button type="button" size="lg" className="w-full" disabled>{t("Deploy now")}</Button>}
      </SectionCard>
    </form>
  );
}
