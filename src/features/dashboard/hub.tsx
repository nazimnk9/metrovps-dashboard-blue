"use client";
import Link from "next/link";
import { useState } from "react";
import { Search, Star } from "lucide-react";
import { cn } from "cn";
import { useT } from "@/components/i18n";
import { EmptyState } from "@/components/shared/empty-state";
import { toast } from "@/components/shared/toaster";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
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
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-lg font-semibold tracking-tight">{t("All services and operations")}</h2>
        <div className="relative w-full sm:w-80">
          <Search aria-hidden className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input value={query} onChange={(e) => setQuery(e.target.value)} placeholder={t("Search e.g. restore, invoice")} aria-label={t("Find a service or operation")} className="pl-8" />
        </div>
      </div>
      {!groups.length && <EmptyState>{t("Nothing matches “")}{query}”.</EmptyState>}
      <div className="gap-4 sm:columns-2 xl:columns-3">
        {groups.map((g) => (
          <Card key={g.title} className="mb-4 break-inside-avoid gap-2 py-4">
            <CardHeader className="px-4">
              <CardTitle className="flex items-center gap-2 text-sm"><g.icon className="size-4 text-primary" />{t(g.title)}</CardTitle>
            </CardHeader>
            <CardContent className="px-2">
              <ul>
                {g.items.map((i) => (
                  <li key={i.href} className="flex items-center gap-1">
                    <Link href={i.href} className="flex min-w-0 flex-1 items-center gap-2.5 rounded-md px-2 py-1.5 text-sm hover:bg-accent hover:text-accent-foreground">
                      <i.icon className="size-4 shrink-0 text-muted-foreground" />
                      <span className="min-w-0 flex-1 truncate">{t(i.label)}</span>
                      {counts[i.href] !== undefined && <Badge variant="secondary">{counts[i.href]}</Badge>}
                    </Link>
                    <PinButton href={i.href} pinned={pins.includes(i.href)} label={i.label} />
                  </li>
                ))}
              </ul>
            </CardContent>
          </Card>
        ))}
      </div>
    </section>
  );
}
