"use client";
import { useState } from "react";
import { ChevronDown, Search } from "lucide-react";
import { useT } from "@/components/i18n";
import { EmptyState } from "@/components/shared/empty-state";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";

const ARTICLES: [topic: string, question: string, answer: string][] = [
  ["Servers", "How do I connect with SSH?", "Open the server, go to the Console tab and copy the SSH command. Use your key or the root password."],
  ["Servers", "How do I change my plan?", "Server → Settings → Resize. The new price applies from the next invoice."],
  ["Servers", "I cannot stop or destroy a server", "The server is probably locked. Server → Settings → Unlock server."],
  ["Backups", "How do snapshots work?", "A snapshot is a copy of the disk. Create one before upgrades and restore it to roll back."],
  ["Network", "How do I open a port?", "Create a firewall, add an inbound allow rule, then apply it on the server's Networking tab."],
  ["Network", "How do I set reverse DNS?", "Compute → IP Addresses → Edit PTR."],
  ["Domains", "Which documents does a .bd domain need?", "Upload an identity document when ordering. BTCL verifies every .bd registrant."],
  ["Billing", "Are deposits refundable?", "No. All deposits are final and cannot be withdrawn or refunded."],
  ["Security", "How do I turn on two-factor sign-in?", "Security → Two-Factor Auth, scan the QR code and confirm the 6-digit code."],
];

export function Articles() {
  const t = useT();
  const [query, setQuery] = useState("");
  const found = ARTICLES.filter((a) => a.join(" ").toLowerCase().includes(query.toLowerCase()));
  return (
    <>
      <div className="relative mb-4 max-w-md">
        <Search aria-hidden className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground" />
        <Input value={query} onChange={(e) => setQuery(e.target.value)} placeholder={t("Search articles…")} aria-label={t("Search articles")} className="pl-8" />
      </div>
      {!found.length && <EmptyState>{t("No article matches. Open a ticket and we will help.")}</EmptyState>}
      <div className="grid items-start gap-4 lg:grid-cols-2">
        {found.map(([topic, question, answer]) => (
          <Card key={question} className="py-4">
            <CardContent>
              <details className="group">
                <summary className="flex items-start justify-between gap-3">
                  <span className="space-y-2"><Badge variant="secondary">{t(topic)}</Badge><span className="block font-medium">{t(question)}</span></span>
                  <ChevronDown className="size-4 shrink-0 text-muted-foreground transition-transform group-open:rotate-180" />
                </summary>
                <p className="mt-2 text-sm text-muted-foreground">{t(answer)}</p>
              </details>
            </CardContent>
          </Card>
        ))}
      </div>
    </>
  );
}
