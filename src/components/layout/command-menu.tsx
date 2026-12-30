"use client";
import type { Route } from "next";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { ArrowRight, Search, Server } from "lucide-react";
import { useT } from "@/components/i18n";
import { Button } from "@/components/ui/button";
import { Command, CommandDialog, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from "@/components/ui/command";
import { GROUPS } from "@/config/nav";
import type { OwnedLink } from "./types";

/** Ctrl/⌘ K: jump to any page, or to something you own. */
export function CommandMenu({ owned }: { owned: OwnedLink[] }) {
  const t = useT();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") { e.preventDefault(); setOpen((o) => !o); }
    };
    addEventListener("keydown", onKey);
    return () => removeEventListener("keydown", onKey);
  }, []);
  const go = (href: Route) => { change(false); router.push(href); };
  const change = (next: boolean) => { setOpen(next); if (!next) setQuery(""); };

  return (
    <>
      <Button variant="outline" onClick={() => setOpen(true)} aria-label={t("Search pages")} className="relative h-10 justify-start bg-card font-medium text-muted-foreground hover:text-foreground max-md:size-9 max-md:px-0 md:w-full md:max-w-md">
        <Search className="md:ml-0.5 max-md:mx-auto" />
        <span className="max-md:hidden">{t("Search or jump to…")}</span>
        <kbd className="pointer-events-none absolute right-2 hidden h-6 items-center rounded-full border bg-muted px-2 font-mono text-[10px] font-medium md:flex">Ctrl K</kbd>
      </Button>
      <CommandDialog open={open} onOpenChange={change} title={t("Quick search")} description={t("Search pages, servers, domains…")}>
        <Command>
          <CommandInput value={query} onValueChange={setQuery} placeholder={t("Search pages, servers, domains…")} />
          <CommandList className="max-h-[60vh]">
            <CommandEmpty>{t("No page matches the search.")}</CommandEmpty>
            {/* Owned resources only appear once you type, so the default list stays short. */}
            {query.trim() && owned.length > 0 && (
              <CommandGroup heading={t("Your resources")}>
                {owned.map((n) => <CommandItem key={n.href + n.label} value={n.label} onSelect={() => go(n.href)}><Server />{n.label}</CommandItem>)}
              </CommandGroup>
            )}
            {GROUPS.map((g) => (
              <CommandGroup key={g.title} heading={t(g.title)}>
                {g.items.map((n) => (
                  <CommandItem key={n.href} value={`${g.title} ${n.label} ${t(n.label)}`} onSelect={() => go(n.href)}>
                    <n.icon />{t(n.label)}<ArrowRight className="ml-auto opacity-0 in-data-[selected=true]:opacity-100" />
                  </CommandItem>
                ))}
              </CommandGroup>
            ))}
          </CommandList>
        </Command>
      </CommandDialog>
    </>
  );
}
