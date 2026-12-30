"use client";
import Link from "next/link";
import { useActionState, useState } from "react";
import { Check } from "lucide-react";
import { cn } from "cn";
import { useT, Title } from "@/components/i18n";
import { Flag } from "@/components/shared/flag";
import { FieldError, Notice, SubmitButton } from "@/components/shared/form-feedback";
import { FormSelect } from "@/components/shared/form-select";
import { Specs } from "@/components/shared/specs";
import { Taka } from "@/components/shared/taka";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { APPLICATIONS, isPreorder, PLANS, priceFor, REGIONS, SYSTEMS } from "@/lib/catalog";
import { COUPONS } from "@/lib/policy";
import type { Cycle, Processor, Region, SshKey } from "@/lib/types";
import { deploy } from "./actions";

const PER: Record<Cycle, string> = { hourly: "/hr", monthly: "/mo", yearly: "/yr" };
const tile = "cursor-pointer rounded-2xl border-2 bg-background/60 text-left transition-all outline-none hover:-translate-y-0.5 hover:border-primary/50 hover:shadow-soft focus-visible:ring-[3px] focus-visible:ring-ring/50";
const on = "border-primary bg-accent shadow-soft";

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

/** One stop on the order line: the node fills once the choice is made. */
function Stop({ n, title, note, done, last, children }: { n: number; title: string; note?: string; done: boolean; last?: boolean; children: React.ReactNode }) {
  const t = useT();
  return (
    <section className="relative animate-rise sm:pl-16" style={{ animationDelay: `${n * 70}ms` }}>
      {!last && <span aria-hidden className={cn("absolute top-12 -bottom-5 left-[1.15rem] w-1.5 rounded-full max-sm:hidden", done ? "bg-primary" : "bg-primary/20")} />}
      <span aria-hidden className={cn("absolute top-4 left-0 grid size-11 place-items-center rounded-full border-4 border-primary font-mono text-sm font-bold transition-all max-sm:hidden", done ? "bg-primary text-primary-foreground" : "bg-card text-primary")}>
        {done ? <Check className="size-5" strokeWidth={3} /> : n}
      </span>
      <div className="space-y-4 rounded-3xl border bg-card p-5 shadow-soft">
        <h2 className="flex flex-wrap items-baseline gap-x-3 text-lg font-bold"><span><Title>{title}</Title></span>{note && <span className="font-sans text-xs font-semibold text-primary">{note}</span>}</h2>
        {children}
      </div>
    </section>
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
    <form action={action} noValidate className="grid items-start gap-6 xl:grid-cols-[minmax(0,1fr)_22rem]">
      {Object.entries({ region, planId: plan?.id ?? "", cycle, os: image, hostname, coupon: applied, sshKeyId: sshKey }).map(([k, v]) => <input key={k} type="hidden" name={k} value={v} />)}

      <div className="min-w-0 space-y-5">
        <Stop n={1} title="Region" note={region} done>
          <div className="grid gap-3 sm:grid-cols-2">
            {REGIONS.map((r) => (
              <button type="button" key={r} aria-pressed={region === r} onClick={() => setRegion(r)} className={cn(tile, "relative flex items-center gap-4 overflow-hidden p-5", region === r && on)}>
                <Flag region={r} className="h-10 w-16 rounded-lg shadow-soft" />
                <span className="min-w-0 flex-1">
                  <span className="block font-display text-base font-bold">{r}</span>
                  <span className="block truncate text-xs text-muted-foreground">{t(r === "Bangladesh" ? "Dhaka · local peering" : "Singapore · APAC edge")}</span>
                </span>
                <Mark picked={region === r} />
              </button>
            ))}
          </div>
        </Stop>

        <Stop n={2} title="Select plan" note={plan?.name} done={!!plan}>
          <div className="flex flex-wrap gap-3">
            <Segment value={processor} options={["Intel", "AMD"]} onChange={setProcessor} />
            <Segment value={cycle} options={["hourly", "monthly", "yearly"]} onChange={setCycle} />
          </div>
          <div className="space-y-2">
            {PLANS.filter((p) => p.processor === processor).map((p) => {
              const picked = plan?.id === p.id;
              return (
                <button type="button" key={p.id} aria-pressed={picked} onClick={() => setPlan(p.id)} className={cn(tile, "grid w-full items-center gap-x-5 gap-y-3 p-4 lg:grid-cols-[minmax(0,11rem)_minmax(0,1fr)_8.5rem]", picked && on)}>
                  <span className="flex flex-wrap items-center gap-2">
                    <Mark picked={picked} />
                    <span className="font-display font-bold">{p.name}</span>
                    {p.popular && <Badge>{t("Popular")}</Badge>}
                    {isPreorder(region, processor) && <Badge variant="outline" className="border-warning/40 text-warning">{t("Pre-order")}</Badge>}
                  </span>
                  <Specs plan={p} disk="NVMe" className="2xl:grid-cols-4" />
                  <span className="lg:text-right"><Taka value={priceFor(p, cycle)} className="font-mono text-2xl font-bold" /><span className="text-xs text-muted-foreground">{PER[cycle]}</span></span>
                </button>
              );
            })}
          </div>
          {error("planId")}
        </Stop>

        <Stop n={3} title="Operating system / application" note={image} done>
          <Segment value={tab} options={["Operating System", "Applications"]} onChange={setTab} />
          <div className="grid grid-cols-2 gap-3 md:grid-cols-3 2xl:grid-cols-4">
            {tab === "Operating System"
              ? SYSTEMS.map((s) => {
                  const picked = s.versions.find((v) => image === `${s.name} ${v}`);
                  return (
                    <div key={s.name} className={cn(tile, "space-y-2 p-3", picked && on)}>
                      <button type="button" aria-pressed={!!picked} onClick={() => setImage(`${s.name} ${s.versions[0]}`)} className="flex w-full items-center gap-2.5 text-left">
                        <span className={cn("grid size-9 shrink-0 place-items-center rounded-full bg-muted font-mono text-sm font-bold", picked && "bg-primary text-primary-foreground")}>{s.name[0]}</span>
                        <span className="text-sm leading-tight font-bold">{s.name}</span>
                      </button>
                      <FormSelect size="sm" label={`${s.name} version`} className="bg-card" value={picked ?? s.versions[0]} options={s.versions} onChange={(v) => setImage(`${s.name} ${v}`)} />
                    </div>
                  );
                })
              : APPLICATIONS.map((a) => (
                  <button type="button" key={a} aria-pressed={image === a} onClick={() => setImage(a)} className={cn(tile, "flex items-center gap-3 p-4 text-sm font-bold", image === a && on)}>
                    <Mark picked={image === a} />{a}
                  </button>
                ))}
          </div>
          {error("os")}
        </Stop>

        <Stop n={4} title="Server details" done={!!hostname} last>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="grid content-start gap-2">
              <Label htmlFor="hostname-text">{t("Server hostname")}</Label>
              <Input id="hostname-text" value={hostname} onChange={(e) => setHostname(e.target.value)} className="font-mono" />
              {error("hostname")}
            </div>
            <div className="grid content-start gap-2">
              <Label>{t("SSH key to install (optional)")}</Label>
              <FormSelect label="SSH key to install" value={sshKey} onChange={setSshKey} options={[{ value: "", label: "None" }, ...sshKeys.map((k) => ({ value: k.id, label: k.name }))]} />
              <Link href="/security/ssh-keys" className="text-xs font-bold text-primary hover:underline">{t("Manage SSH keys")}</Link>
            </div>
          </div>
        </Stop>
      </div>

      {/* The order summary reads like a boarding pass. */}
      <aside aria-label={t("Order summary")} className="overflow-hidden rounded-3xl border bg-card shadow-lift xl:sticky xl:top-20">
        <div className="bg-ink px-5 py-4 text-ink-foreground">
          <p className="text-[11px] font-bold tracking-[0.14em] text-muted-foreground uppercase">{t("Order summary")}</p>
          <p className="mt-2 flex items-center gap-3 font-mono text-2xl font-bold">
            <span className="font-display text-base">{t("You")}</span>
            <span aria-hidden className="relative h-1 flex-1 rounded-full bg-primary/25"><span className="absolute top-1/2 left-1/2 size-3 -translate-1/2 rounded-full bg-primary ring-4 ring-card" /></span>
            <Flag region={region} className="h-7 w-11 rounded-md" />
          </p>
        </div>
        <div className="space-y-4 p-5">
          <dl className="grid grid-cols-2 gap-3 text-sm">
            {([["Plan", plan?.name ?? t("Pick a plan")], ["Region", region], ["Billing", cycle], ["Image", image], ["Hostname", hostname || t("no hostname")]] as const).map(([label, value]) => (
              <div key={label} className="min-w-0 last:col-span-2"><dt className="eyebrow text-[10px]">{t(label)}</dt><dd className={cn("truncate font-bold", label === "Billing" && "capitalize")}>{value}</dd></div>
            ))}
          </dl>
          <div className="flex gap-2">
            <Input value={coupon} onChange={(e) => setCoupon(e.target.value.toUpperCase())} placeholder="Coupon: DEMO10" aria-label={t("Coupon code")} className="h-10 font-mono uppercase" />
            <Button type="button" variant="outline" onClick={() => setApplied(coupon.trim())}>{t("Apply")}</Button>
          </div>
          {applied && !found && <p className="text-xs font-bold text-destructive">{t("That coupon is not valid.")}</p>}
          {discount > 0 && <p className="flex justify-between text-sm font-bold text-success"><span>{t("You save")}</span><Taka value={discount} /></p>}
        </div>
        <div className="perforation mx-0 space-y-4 p-5">
          <p className="flex items-baseline justify-between"><span className="eyebrow">{t("Total")}</span><span className="font-mono text-4xl font-bold">{plan ? <Taka value={subtotal - discount} /> : "—"}</span></p>
          <Notice state={state} />
          {plan ? <SubmitButton size="lg" className="w-full">{t("Deploy now")}</SubmitButton> : <Button type="button" size="lg" className="w-full" disabled>{t("Deploy now")}</Button>}
        </div>
      </aside>
    </form>
  );
}
