"use client";
import { useState } from "react";
import { ChevronDown, Globe, Search, TriangleAlert } from "lucide-react";
import { cn } from "cn";
import { useT } from "@/components/i18n";
import { ActionForm } from "@/components/shared/action-form";
import { PageHeader } from "@/components/shared/page-header";
import { SectionCard } from "@/components/shared/section-card";
import { Status } from "@/components/shared/status";
import { Taka } from "@/components/shared/taka";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { DOMAIN_PRICE, EXTENSIONS } from "@/lib/catalog";
import { registerDomain } from "./actions";

const RULES = [".bd (Direct)", ".com.bd / .net.bd", ".org.bd", ".id.bd", ".info.bd", ".edu.bd / .ac.bd", ".gov.bd / .mil.bd"];

export function DomainSearch({ owned }: { owned: string[] }) {
  const t = useT();
  const [query, setQuery] = useState("");
  const [label, setLabel] = useState("");
  const [picked, setPicked] = useState("");
  const [error, setError] = useState("");
  function search(e: React.FormEvent) {
    e.preventDefault();
    const name = query.trim().toLowerCase().split(".")[0] ?? "";
    const valid = /^[a-z0-9]([a-z0-9-]{1,61}[a-z0-9])?$/.test(name);
    setError(valid ? "" : "Use letters, numbers and hyphens (at least 3 characters).");
    setLabel(valid ? name : "");
    setPicked("");
  }
  // Mock availability. The real check belongs to the registry API.
  const taken = (domain: string) => owned.includes(domain) || /^(google|taken|example)\./.test(domain);
  return (
    <div className="space-y-4">
      <PageHeader title="Find your .BD domain" description="Secure your digital identity in Bangladesh with local support and instant DNS control." />
      <Card>
        <CardContent>
          <form onSubmit={search} className="flex flex-col gap-2 sm:flex-row">
            <label className="sr-only" htmlFor="domain-query">{t("Domain name")}</label>
            <Input id="domain-query" value={query} onChange={(e) => setQuery(e.target.value)} placeholder={t("Enter your desired domain name")} className="h-10 flex-1" />
            <Button size="lg"><Search />{t("Search Domain")}</Button>
          </form>
          {error && <p role="alert" className="mt-2 text-sm font-medium text-destructive">{t(error)}</p>}
          <p className="mt-3 text-xs text-muted-foreground">{t(".BD domain registration")} · {t("From")} <Taka value={DOMAIN_PRICE} className="font-medium text-foreground" /> {t("/ year")}</p>
        </CardContent>
      </Card>

      {label && (
        <SectionCard title={`Results for ${label}`}>
          <div className="grid gap-3 md:grid-cols-2">
            {EXTENSIONS.map((ext) => {
              const domain = label + ext;
              const selected = picked === domain;
              return (
                <div key={ext} className={cn("flex flex-wrap items-center gap-3 rounded-lg border p-3", selected && "border-primary bg-accent")}>
                  <span className="mr-auto font-mono text-sm font-semibold break-all">{domain}</span>
                  {taken(domain) ? (
                    <span className="flex items-center gap-2 text-xs text-muted-foreground"><Status value="unpaid" />{t("Not available")}</span>
                  ) : (
                    <>
                      <span className="text-sm text-muted-foreground"><Taka value={DOMAIN_PRICE} className="font-medium text-foreground" /> <span className="text-xs">{t("/yr (sample)")}</span></span>
                      <Button type="button" size="sm" variant={selected ? "default" : "outline"} onClick={() => setPicked(selected ? "" : domain)}>{t(selected ? "Selected" : "Register")}</Button>
                    </>
                  )}
                </div>
              );
            })}
          </div>
        </SectionCard>
      )}

      {picked && (
        <SectionCard key={picked} title={<span className="flex items-center gap-2"><Globe className="size-4 text-primary" />{t("Register")} {picked}</span>} description="Upload the required document. BTCL verifies every .bd registrant." className="border-primary">
          <ActionForm action={registerDomain} hidden={{ domain: picked }} submit="Place order" fields={[{ name: "document", type: "file", label: "Identity document", accept: ".jpg,.jpeg,.png,.gif,.pdf,.doc,.docx", hint: "Images, PDF, DOC or DOCX, up to 5 MB", wide: true }]} />
        </SectionCard>
      )}

      <SectionCard title="Documents required for .bd domains" description="An order cannot be placed without the required documents." contentClassName="space-y-3">
        <div className="divide-y">
          {RULES.map((ext) => (
            <details key={ext} className="group py-3">
              <summary className="flex items-center justify-between gap-3 text-sm font-medium">{ext}<ChevronDown className="size-4 text-muted-foreground transition-transform group-open:rotate-180" /></summary>
              <p className="mt-1.5 text-sm text-muted-foreground">{t("The official document list for")} {ext} {t("comes from the backend (not included in the demo).")}</p>
            </details>
          ))}
        </div>
        <p className="flex items-start gap-2 rounded-md border border-warning/30 bg-warning/10 p-3 text-sm"><TriangleAlert className="mt-0.5 size-4 shrink-0 text-warning" /><span><b className="font-semibold">{t("3-day verification window.")}</b> {t("All documents must reach us within 3 days of payment or BTCL suspends the domain automatically.")}</span></p>
      </SectionCard>
    </div>
  );
}
