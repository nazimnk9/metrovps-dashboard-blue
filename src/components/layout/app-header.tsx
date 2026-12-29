"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { Wallet } from "lucide-react";
import { cn } from "cn";
import { useT } from "@/components/i18n";
import { Taka } from "@/components/shared/taka";
import { Button } from "@/components/ui/button";
import { DropdownMenu, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Separator } from "@/components/ui/separator";
import { SidebarTrigger } from "@/components/ui/sidebar";
import type { User } from "@/lib/types";
import { CommandMenu } from "./command-menu";
import { Notifications, QuickCreate } from "./header-menus";
import type { Alert, OwnedLink, Summary } from "./types";
import { UserAvatar, UserMenuContent } from "./user-menu";

/** Sticky top bar. `preferences` holds the server-rendered language and theme forms. */
export function AppHeader({ user, summary, alerts, owned, preferences }: { user: User; summary: Summary; alerts: Alert[]; owned: OwnedLink[]; preferences: React.ReactNode }) {
  const t = useT();
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 10);
    onScroll();
    addEventListener("scroll", onScroll, { passive: true });
    return () => removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header className={cn("sticky top-0 z-30 flex h-16 shrink-0 items-center gap-2 rounded-t-xl px-4 transition-shadow sm:gap-3 2xl:px-6", scrolled ? "border-b bg-background/80 shadow-sm backdrop-blur-lg" : "bg-background")}>
      <SidebarTrigger variant="outline" />
      <Separator orientation="vertical" className="h-6! max-sm:hidden" />
      <CommandMenu owned={owned} />
      <div className="ml-auto flex items-center gap-1 sm:gap-2">
        <Button asChild variant="outline" size="sm" className="max-lg:hidden">
          <Link href="/billing/add-funds" title={t("Wallet balance — add funds")}><Wallet className="text-primary" /><Taka value={summary.balance} /></Link>
        </Button>
        <QuickCreate />
        {preferences}
        <Notifications alerts={alerts} />
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="icon" className="rounded-full" aria-label={t("Open your profile")}><UserAvatar name={user.name} /></Button>
          </DropdownMenuTrigger>
          <UserMenuContent user={user} summary={summary} />
        </DropdownMenu>
      </div>
    </header>
  );
}
