"use client";
import Link from "next/link";
import { startTransition } from "react";
import { CreditCard, KeyRound, LogOut, Lock, ShieldCheck, User as UserIcon } from "lucide-react";
import { useT } from "@/components/i18n";
import { Taka } from "@/components/shared/taka";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { DropdownMenuContent, DropdownMenuGroup, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator } from "@/components/ui/dropdown-menu";
import { logout } from "@/features/auth/actions";
import { initials } from "@/lib/format";
import type { User } from "@/lib/types";
import type { Summary } from "./types";

export function UserAvatar({ name, className }: { name: string; className?: string }) {
  return (
    <Avatar className={className}>
      <AvatarFallback className="bg-primary font-mono text-xs font-bold text-primary-foreground">{initials(name)}</AvatarFallback>
    </Avatar>
  );
}

const LINKS = [["/settings", "My Profile", UserIcon], ["/settings/password", "Change Password", Lock], ["/billing/add-funds", "Add Funds", CreditCard], ["/security/2fa", "Two-Factor Auth", ShieldCheck], ["/security/ssh-keys", "SSH Keys", KeyRound]] as const;

/** Account at a glance: balances, what needs attention, shortcuts and sign out. */
export function UserMenuContent({ user, summary }: { user: User; summary: Summary }) {
  const t = useT();
  const figures = [
    ["Wallet balance", <Taka key="w" value={summary.balance} />], ["B2B credit", <Taka key="b" value={summary.b2bBalance} />],
    ["Online", `${summary.online}/${summary.servers}`], ["Tickets", summary.tickets], ["Due", <Taka key="d" value={summary.due} />],
  ] as const;
  return (
    <DropdownMenuContent align="end" sideOffset={8} className="w-72">
      <DropdownMenuLabel className="flex items-center gap-2 font-normal">
        <UserAvatar name={user.name} />
        <span className="grid min-w-0">
          <span className="truncate text-sm font-semibold">{user.name}</span>
          <span className="truncate text-xs text-muted-foreground">{user.email}</span>
        </span>
      </DropdownMenuLabel>
      <DropdownMenuSeparator />
      <dl className="grid grid-cols-2 gap-1 p-1 text-xs">
        {figures.map(([label, value]) => (
          <div key={label} className="rounded-xl bg-muted px-2.5 py-1.5 last:col-span-2"><dt className="text-muted-foreground">{t(label)}</dt><dd className="font-mono text-sm font-bold tabular-nums">{value}</dd></div>
        ))}
      </dl>
      <DropdownMenuSeparator />
      <DropdownMenuGroup>
        {LINKS.map(([href, label, Icon]) => (
          <DropdownMenuItem key={href} asChild><Link href={href}><Icon />{t(label)}</Link></DropdownMenuItem>
        ))}
      </DropdownMenuGroup>
      <DropdownMenuSeparator />
      <DropdownMenuItem variant="destructive" onSelect={() => startTransition(() => logout())}><LogOut />{t("Sign out")}</DropdownMenuItem>
    </DropdownMenuContent>
  );
}
