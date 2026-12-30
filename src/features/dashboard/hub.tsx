"use client";
import Link from "next/link";
import { useState } from "react";
import { Search, Star } from "lucide-react";
import { cn } from "cn";
import { useT, Title } from "@/components/i18n";
import { EmptyState } from "@/components/shared/empty-state";
import { toast } from "@/components/shared/toaster";
import { Button } from "@/components/ui/button";
import { LINES } from "@/config/lines";
import { GROUPS } from "@/config/nav";
import { togglePin } from "@/features/resources/actions";

/** What can be done on each page, so people can find a task without knowing where it lives. */
const OPERATIONS: Record<string, string> = {
  "/overview": "summary health spending renewals", "/all": "every module operation", "/reports": "download csv json export data", "/notifications": "alerts mark read", "/activity": "history audit export", "/status": "uptime incidents maintenance",
  "/servers": "clone billing cycle start stop reboot bulk manage rename resize rebuild destroy console password rescue lock", "/deploy": "order create server coupon", "/volumes": "disk attach detach resize delete", "/backups": "snapshot restore delete",
  "/firewalls": "port rule allow deny", "/ips": "reverse dns ptr order release", "/monitoring": "cpu memory disk alert rule", "/domains": "renew nameserver auto-renew", "/domains/register": "search buy .bd",
  "/dns": "zone record edit import export", "/billing": "invoice pay all print pdf", "/billing/add-funds": "deposit top up voucher auto apply", "/billing/transactions": "payments history", "/billing/payment-methods": "bkash nagad card auto top-up",
  "/billing/usage": "cost budget estimate", "/referrals": "affiliate link", "/b2b": "reseller pricing", "/b2b/ledger": "credit history", "/b2b/transfer": "move credit", "/b2b/api": "key rotate ip whitelist",
  "/security/2fa": "authenticator", "/security/ssh-keys": "add delete key", "/security/passkeys": "biometric", "/security/sessions": "devices sign out", "/developers": "token webhook",
  "/billing/renewals": "due date recurring monthly cost cancel auto-renew", "/limits": "quota maximum increase", "/tools": "password generator subnet cidr calculator chmod permissions",
  "/cloud/scripts": "startup shell script run create edit delete",
  "/verification": "email mobile otp nid identity kyc",
  "/support": "ticket reply close reopen rate", "/support/new": "open ticket attachment", "/support/knowledge": "help articles", "/settings": "profile company email avatar preferences", "/settings/password": "change password", "/team": "invite role remove",
};

function PinButton({ href, pinned, label }: { href: string; pinned: boolean; label: string }) {
  const t = useT();
  return (
    <form action={async (data) => { const result = await togglePin({}, data); if (result.message) toast(result.message); }}>
      <input type="hidden" name="href" value={href} />
      <Button type="submit" variant="ghost" size="icon" className="size-7" aria-pressed={pinned} aria-label={`${t(pinned ? "Unpin" : "Pin")} ${t(label)}`}>
        <Star className={cn(pinned ? "fill-primary text-primary" : "text-muted-foreground")} />
      </Button>
    </form>
  );
}

export function Hub({ counts, pins }: { counts: Record<string, number>; pins: string[] }) {
  const t = useT();
  const [query, setQuery] = useState("");
  const q = query.trim().toLowerCase();
  const groups = GROUPS.map((g) => ({ ...g, items: g.items.filter((i) => `${g.title} ${i.label} ${OPERATIONS[i.href] ?? "create edit pause resume delete duplicate bulk"}`.toLowerCase().includes(q)) })).filter((g) => g.items.length);
  return (
    <section aria-label="All services and operations">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-xl font-bold tracking-tight"><Title>All services and operations</Title></h2>
        <label className="flex h-11 w-full items-center gap-2 rounded-full border border-input bg-card px-4 shadow-soft focus-within:border-primary sm:w-96">
          <Search aria-hidden className="size-4 text-muted-foreground" />
          <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder={t("Search e.g. restore, invoice")} aria-label={t("Find a service or operation")} className="min-w-0 flex-1 bg-transparent text-sm outline-none" />
        </label>
      </div>
      {!groups.length && <EmptyState>{t("Nothing matches “")}{query}”.</EmptyState>}
      <div className="space-y-3">
        {groups.map((g) => (
          <div key={g.title} data-line={LINES[g.section].key} className="grid overflow-hidden rounded-3xl border bg-card shadow-soft lg:grid-cols-[13rem_minmax(0,1fr)]">
            <h3 className="flex items-center gap-3 bg-accent px-5 py-4 text-base font-bold">
              <span className="grid size-10 shrink-0 place-items-center rounded-full bg-primary text-primary-foreground"><g.icon className="size-5" /></span>
              <span><Title>{g.title}</Title><span className="block font-sans text-xs font-medium text-muted-foreground">{g.items.length} {t("stations")}</span></span>
            </h3>
            <ul className="flex flex-wrap content-center gap-2 p-4">
              {g.items.map((i) => (
                <li key={i.href} className="flex items-center rounded-full border bg-background/60 pr-1 transition-all hover:-translate-y-0.5 hover:border-primary hover:shadow-soft">
                  <Link href={i.href} className="flex items-center gap-2 py-1.5 pr-2 pl-2 text-sm font-semibold">
                    <span aria-hidden className="size-3 rounded-full border-[3px] border-primary" />
                    <i.icon className="size-4 text-muted-foreground" />
                    {t(i.label)}
                    {counts[i.href] !== undefined && <span className="rounded-full bg-primary px-1.5 font-mono text-[10px] leading-4 text-primary-foreground">{counts[i.href]}</span>}
                  </Link>
                  <PinButton href={i.href} pinned={pins.includes(i.href)} label={i.label} />
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </section>
  );
}
