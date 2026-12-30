"use client";
import type { Route } from "next";
import Link from "next/link";
import { Bell, CircleAlert, CircleCheck, Plus } from "lucide-react";
import { useT } from "@/components/i18n";
import { Button } from "@/components/ui/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { NAV, productIcon } from "@/config/nav";
import type { Alert } from "./types";

export function Notifications({ alerts }: { alerts: Alert[] }) {
  const t = useT();
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="icon" className="relative rounded-full" aria-label={`${t("Notifications")}, ${alerts.length} ${t("new")}`}>
          <Bell />
          {alerts.length > 0 && <span className="absolute top-0.5 right-0.5 grid min-w-4 place-items-center rounded-full bg-destructive px-1 text-[10px] leading-4 font-semibold text-background">{alerts.length}</span>}
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-80 max-w-[calc(100vw-2rem)]">
        <DropdownMenuLabel className="flex justify-between">{t("Notifications")}<span className="font-normal text-muted-foreground">{alerts.length} {t("new")}</span></DropdownMenuLabel>
        <DropdownMenuSeparator />
        <div className="max-h-80 overflow-y-auto">
          {alerts.map((a) => (
            <DropdownMenuItem key={a.text} asChild className="items-start">
              <Link href={a.href}><CircleAlert className="mt-0.5 text-warning" /><span className="leading-snug">{a.text}</span></Link>
            </DropdownMenuItem>
          ))}
          {!alerts.length && (
            <p className="flex flex-col items-center gap-2 py-6 text-sm text-muted-foreground"><CircleCheck className="size-5 text-success" />{t("You are all caught up.")}</p>
          )}
        </div>
        <DropdownMenuSeparator />
        <DropdownMenuItem asChild className="justify-center font-medium text-primary"><Link href="/notifications">{t("View all notifications")}</Link></DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

const CREATE: [string, string][] = [["/deploy", "Cloud server"], ["/volumes", "Storage volume"], ["/firewalls", "Firewall"], ["/cloud/databases", "Database"], ["/cloud/load-balancers", "Load balancer"], ["/cloud/kubernetes", "Kubernetes cluster"], ["/domains/register", "Domain"], ["/dns", "DNS zone"], ["/support/new", "Support ticket"]];
const iconFor = (href: string) => NAV.find((n) => n.href === href)?.icon ?? productIcon(href);

export function QuickCreate() {
  const t = useT();
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button size="sm" className="h-9 max-xl:size-9 max-xl:px-0! max-lg:hidden" aria-label={t("Create")}><Plus /><span className="max-xl:hidden">{t("Create")}</span></Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-52">
        {CREATE.map(([href, label]) => {
          const Icon = iconFor(href);
          return <DropdownMenuItem key={href} asChild><Link href={href as Route}><Icon />{t(label)}</Link></DropdownMenuItem>;
        })}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
