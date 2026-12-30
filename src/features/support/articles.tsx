"use client";
import { useState } from "react";
import { ChevronDown, Search } from "lucide-react";
import { cn } from "cn";
import { useT } from "@/components/i18n";
import { EmptyState } from "@/components/shared/empty-state";
import { Pagination } from "@/components/shared/pagination";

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

const PER_PAGE = 5;

export function Articles() {
  const t = useT();
  const [query, setQuery] = useState("");
  const [topic, setTopic] = useState("");
  const [page, setPage] = useState(0);
  const found = ARTICLES.filter((a) => (!topic || a[0] === topic) && a.join(" ").toLowerCase().includes(query.toLowerCase()));
  const pages = Math.ceil(found.length / PER_PAGE);
  return (
    <>
      <div className="mb-5 flex flex-wrap items-center gap-3">
        <label className="flex h-11 w-full items-center gap-2 rounded-full border border-input bg-card px-4 shadow-soft focus-within:border-primary sm:w-80">
          <Search aria-hidden className="size-4 text-muted-foreground" />
          <input value={query} onChange={(e) => { setQuery(e.target.value); setPage(0); }} placeholder={t("Search articles…")} aria-label={t("Search articles")} className="min-w-0 flex-1 bg-transparent text-sm outline-none" />
        </label>
        <div className="flex flex-wrap gap-2">
          {["", ...new Set(ARTICLES.map((a) => a[0]))].map((name) => (
            <button key={name || "all"} type="button" aria-pressed={topic === name} onClick={() => { setTopic(name); setPage(0); }} className={cn("rounded-full border bg-card px-3.5 py-1.5 text-xs font-bold transition-all hover:border-primary", topic === name && "border-primary bg-primary text-primary-foreground")}>{t(name || "All")}</button>
          ))}
        </div>
      </div>
      {!found.length && <EmptyState>{t("No article matches. Open a ticket and we will help.")}</EmptyState>}
      <div className="space-y-2">
        {found.slice(page * PER_PAGE, (page + 1) * PER_PAGE).map(([name, question, answer]) => (
          <details key={question} className="group rounded-3xl border bg-card shadow-soft transition-colors open:border-primary/60">
            <summary className="flex items-center gap-4 p-4">
              <span className="w-24 shrink-0 rounded-full bg-accent py-1 text-center text-[11px] font-bold text-primary uppercase max-sm:hidden">{t(name)}</span>
              <span className="min-w-0 flex-1 font-bold">{t(question)}</span>
              <span aria-hidden className="grid size-8 shrink-0 place-items-center rounded-full border transition-all group-open:rotate-180 group-open:bg-primary group-open:text-primary-foreground"><ChevronDown className="size-4" /></span>
            </summary>
            <p className="border-t border-dashed px-5 py-4 text-sm text-muted-foreground">{t(answer)}</p>
          </details>
        ))}
      </div>
      {pages > 1 && <div className="mt-4"><Pagination page={page} pages={pages} total={found.length} size={PER_PAGE} onPage={setPage} /></div>}
    </>
  );
}
