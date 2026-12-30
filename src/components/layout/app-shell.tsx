"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { ChevronDown, CreditCard, House, Menu, PanelLeftClose, PanelLeftOpen, Plus, Search, Server, Wallet, X } from "lucide-react";
import { cn } from "cn";
import { useT } from "@/components/i18n";
import { Logo, LogoMark } from "@/components/shared/logo";
import { Taka } from "@/components/shared/taka";
import { DropdownMenu, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Sheet, SheetContent, SheetTitle } from "@/components/ui/sheet";
import { LINES, locate } from "@/config/lines";
import { GROUPS, SECTIONS } from "@/config/nav";
import type { User } from "@/lib/types";
import { CommandMenu } from "./command-menu";
import { Notifications, QuickCreate } from "./header-menus";
import type { Alert, OwnedLink, Summary } from "./types";
import { UserAvatar, UserMenuContent } from "./user-menu";

/** The one sidebar: every area is a line that unfolds into its stations. */
function Sidebar({ path, unread, summary, onGo }: { path: string; unread: number; summary: Summary; onGo?: () => void }) {
  const t = useT();
  const { current, group } = locate(path);
  const [filter, setFilter] = useState("");
  // The area opened by hand, until you travel somewhere; then the current one opens again.
  const [browse, setBrowse] = useState({ path, title: group.title });
  const opened = browse.path === path ? browse.title : group.title;
  const query = filter.trim().toLowerCase();
  const match = (text: string) => `${text} ${t(text)}`.toLowerCase().includes(query);
  const groups = GROUPS.map((g) => ({ ...g, shown: query && !match(g.title) ? g.items.filter((i) => match(i.label)) : g.items })).filter((g) => g.shown.length);
  const travel = () => { setFilter(""); onGo?.(); };

  return (
    <div className="flex h-full w-72 max-w-full flex-col border-r bg-card">
      <div className="space-y-3 border-b px-4 pt-4 pb-3">
        <Link href="/overview" onClick={travel} aria-label="MetroVPS dashboard" className="flex h-9 items-center px-1"><Logo className="w-40" /></Link>
        <label className="flex h-10 items-center gap-2 rounded-full border border-input bg-background/60 px-3.5 transition-colors focus-within:border-primary focus-within:bg-card">
          <Search aria-hidden className="size-4 shrink-0 text-muted-foreground" />
          <input value={filter} onChange={(e) => setFilter(e.target.value)} placeholder={t("Find a page…")} aria-label={t("Find a page…")} className="min-w-0 flex-1 bg-transparent text-sm outline-none" />
          {filter && <button type="button" onClick={() => setFilter("")} aria-label={t("Reset")} className="text-muted-foreground hover:text-foreground"><X className="size-4" /></button>}
        </label>
      </div>

      <nav aria-label={t("Main menu")} className="min-h-0 flex-1 overflow-y-auto px-3 pb-4">
        {!groups.length && <p className="px-2 py-6 text-center text-sm text-muted-foreground">{t("No page matches the search.")}</p>}
        {SECTIONS.map((section) => {
          const inside = groups.filter((g) => g.section === section);
          if (!inside.length) return null;
          return (
            <div key={section} data-line={LINES[section].key} className="pt-4">
              <p className="eyebrow mb-1.5 flex items-center gap-2 px-2">
                {t(section)}<span aria-hidden className="h-0.5 flex-1 rounded-full bg-primary/25" />
              </p>
              <ul className="space-y-0.5">
                {inside.map((g) => {
                  const open = !!query || opened === g.title;
                  const here = group.title === g.title;
                  return (
                    <li key={g.title}>
                      <button type="button" aria-expanded={open} onClick={() => setBrowse({ path, title: open ? "" : g.title })}
                        className={cn("group flex w-full items-center gap-3 rounded-2xl p-1.5 pr-2.5 text-left text-sm font-bold transition-colors hover:bg-accent", open && "bg-accent")}>
                        <span className={cn("grid size-8 shrink-0 place-items-center rounded-xl bg-accent text-primary transition-all group-hover:scale-105", open && "bg-card shadow-soft", here && "bg-primary text-primary-foreground shadow-soft")}><g.icon className="size-4" /></span>
                        <span className="min-w-0 flex-1 truncate">{t(g.title)}</span>
                        {g.title === "Home" && unread > 0 && !open
                          ? <span className="rounded-full bg-destructive px-1.5 font-mono text-[10px] leading-4 text-background">{unread}</span>
                          : <span className="font-mono text-[11px] font-medium text-muted-foreground">{g.items.length}</span>}
                        <ChevronDown aria-hidden className={cn("size-4 shrink-0 text-muted-foreground transition-transform duration-200", open && "rotate-180 text-primary")} />
                      </button>
                      {open && (
                        <ul className="relative my-1 animate-in fade-in slide-in-from-top-1">
                          <span aria-hidden className="absolute top-4 bottom-4 left-5 w-[3px] rounded-full bg-primary/25" />
                          {g.shown.map((item) => {
                            const active = item.href === current?.href;
                            return (
                              <li key={item.href}>
                                <Link href={item.href} onClick={travel} aria-current={active ? "page" : undefined}
                                  className={cn("group relative flex items-center gap-3 rounded-full py-1.5 pr-3 pl-[0.9rem] text-[13px] font-semibold text-muted-foreground transition-all hover:bg-accent hover:text-foreground", active && "bg-accent text-primary hover:text-primary")}>
                                  <span aria-hidden className={cn("relative size-[15px] shrink-0 rounded-full border-[3px] border-primary bg-card transition-transform group-hover:scale-110", active && "bg-primary ring-4 ring-primary/20")} />
                                  <span className="min-w-0 flex-1 truncate pl-1.5">{t(item.label)}</span>
                                  {item.href === "/notifications" && unread > 0
                                    ? <span className="rounded-full bg-destructive px-1.5 font-mono text-[10px] leading-4 text-background">{unread}</span>
                                    : <item.icon aria-hidden className={cn("size-3.5 shrink-0 opacity-0 transition-opacity group-hover:opacity-60", active && "opacity-100")} />}
                                </Link>
                              </li>
                            );
                          })}
                        </ul>
                      )}
                    </li>
                  );
                })}
              </ul>
            </div>
          );
        })}
      </nav>

      <div className="border-t p-3">
        <Link href="/servers" onClick={travel} className="flex items-center gap-3 rounded-2xl border bg-background/60 px-3 py-2.5 transition-all hover:border-primary/50 hover:shadow-soft">
          <span aria-hidden className="relative flex size-2.5">
            <span className="absolute inline-flex size-full animate-ping rounded-full bg-success opacity-60" />
            <span className="relative inline-flex size-2.5 rounded-full bg-success" />
          </span>
          <span className="min-w-0 flex-1 text-xs font-bold">{t("Servers online")}</span>
          <span className="font-mono text-sm font-bold tabular-nums">{summary.online}/{summary.servers}</span>
        </Link>
      </div>
    </div>
  );
}

/** Sidebar, slim top bar and, on phones, a bottom dock. */
export function AppShell({ user, summary, alerts, owned, preferences, defaultOpen, children }: {
  user: User; summary: Summary; alerts: Alert[]; owned: OwnedLink[]; preferences: React.ReactNode; defaultOpen: boolean; children: React.ReactNode;
}) {
  const t = useT();
  const path = usePathname();
  const { current, group, line } = locate(path);
  const [open, setOpen] = useState(defaultOpen);
  // Holds the path the drawer was opened on, so travelling anywhere closes it.
  const [drawerAt, setDrawerAt] = useState("");
  const drawer = drawerAt === path;
  const setDrawer = (next: boolean) => setDrawerAt(next ? path : "");
  // Sheets, menus and dialogs render on <body>, so the line colour has to live on the root too.
  useEffect(() => { document.documentElement.dataset.line = line.key; }, [line.key]);

  const remember = (next: boolean) => { setOpen(next); document.cookie = `sidebar_state=${next}; path=/; max-age=31536000; samesite=lax`; };
  const dock = "flex flex-1 flex-col items-center gap-0.5 py-1 text-[10px] font-bold text-muted-foreground aria-[current=page]:text-primary";

  return (
    <div data-line={line.key} className="flex min-h-svh">
      {open && (
        <aside className="no-print sticky top-0 z-40 h-svh shrink-0 max-lg:hidden">
          <Sidebar path={path} unread={alerts.length} summary={summary} />
        </aside>
      )}

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="no-print sticky top-0 z-30 flex h-16 shrink-0 items-center gap-2 border-b bg-background/85 px-3 backdrop-blur-xl sm:gap-3 sm:px-5">
          <button type="button" onClick={() => remember(!open)} aria-label={t("Toggle sidebar")} aria-expanded={open} className="grid size-9 shrink-0 place-items-center rounded-full border bg-card text-muted-foreground transition-colors hover:border-primary hover:text-primary max-lg:hidden">
            {open ? <PanelLeftClose className="size-4" /> : <PanelLeftOpen className="size-4" />}
          </button>
          <Link href="/overview" aria-label="MetroVPS dashboard" className={cn("shrink-0", open && "lg:hidden")}><LogoMark className="size-9" /></Link>
          <nav aria-label="Breadcrumb" className="flex min-w-0 items-center gap-2 text-sm max-xl:hidden">
            <span className="flex items-center gap-1.5 font-semibold text-muted-foreground"><span className="size-2.5 rounded-full bg-primary" />{t(group.title)}</span>
            <span aria-hidden className="h-1 w-6 rounded-full bg-primary/30" />
            <span className="truncate font-bold">{current ? t(current.label) : ""}</span>
          </nav>
          <div className="flex min-w-0 flex-1 justify-center max-md:justify-end">
            <CommandMenu owned={owned} />
          </div>
          <div className="flex items-center gap-1 sm:gap-2">
            <Link href="/billing/add-funds" title={t("Wallet balance — add funds")} className="group flex h-9 items-center gap-2 rounded-full bg-ink py-1 pr-1 pl-3 font-mono text-sm font-bold text-ink-foreground max-md:hidden">
              <Wallet className="size-4" /><Taka value={summary.balance} />
              <span className="grid size-7 place-items-center rounded-full bg-primary text-primary-foreground transition-transform group-hover:rotate-90"><Plus className="size-4" /></span>
            </Link>
            <QuickCreate />
            {preferences}
            <Notifications alerts={alerts} />
            <DropdownMenu>
              <DropdownMenuTrigger aria-label={t("Open your profile")} className="rounded-full outline-none ring-primary transition-all hover:ring-2 focus-visible:ring-2"><UserAvatar name={user.name} className="size-9" /></DropdownMenuTrigger>
              <UserMenuContent user={user} summary={summary} />
            </DropdownMenu>
          </div>
        </header>
        <main className="mx-auto w-full max-w-[100rem] min-w-0 flex-1 px-3 pt-5 pb-32 sm:px-5 lg:px-7">{children}</main>
      </div>

      <nav aria-label={t("Shortcuts")} className="no-print fixed inset-x-3 bottom-3 z-30 flex items-center rounded-full border bg-card/95 px-2 py-1 shadow-lift backdrop-blur lg:hidden">
        <Link href="/overview" className={dock} aria-current={path === "/overview" ? "page" : undefined}><House className="size-5" />{t("Home")}</Link>
        <Link href="/servers" className={dock} aria-current={path.startsWith("/servers") ? "page" : undefined}><Server className="size-5" />{t("Servers")}</Link>
        <Link href="/deploy" aria-label={t("Order server")} className="-mt-7 grid size-14 shrink-0 place-items-center rounded-full bg-primary text-primary-foreground shadow-lift ring-4 ring-background"><Plus className="size-6" /></Link>
        <Link href="/billing" className={dock} aria-current={path.startsWith("/billing") ? "page" : undefined}><CreditCard className="size-5" />{t("Billing")}</Link>
        <button type="button" onClick={() => setDrawer(true)} className={dock}><Menu className="size-5" />{t("Menu")}</button>
      </nav>

      <Sheet open={drawer} onOpenChange={setDrawer}>
        <SheetContent side="left" showCloseButton={false} aria-describedby={undefined} className="w-72 max-w-[calc(100vw-3rem)] gap-0 border-r-0">
          <SheetTitle className="sr-only">{t("Menu")}</SheetTitle>
          <Sidebar path={path} unread={alerts.length} summary={summary} onGo={() => setDrawer(false)} />
        </SheetContent>
      </Sheet>
    </div>
  );
}
