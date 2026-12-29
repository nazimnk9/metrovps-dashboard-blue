"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect } from "react";
import { ChevronRight, ChevronsUpDown } from "lucide-react";
import { useT } from "@/components/i18n";
import { Logo, LogoMark } from "@/components/shared/logo";
import { Badge } from "@/components/ui/badge";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import {
  Sidebar, SidebarContent, SidebarFooter, SidebarGroup, SidebarGroupLabel, SidebarHeader, SidebarMenu, SidebarMenuButton, SidebarMenuItem,
  SidebarMenuSub, SidebarMenuSubButton, SidebarMenuSubItem, SidebarRail, useSidebar,
} from "@/components/ui/sidebar";
import { activeItem, GROUPS, SECTIONS, type NavGroup } from "@/config/nav";
import type { User } from "@/lib/types";
import type { Summary } from "./types";
import { UserAvatar, UserMenuContent } from "./user-menu";

/** A collapsible entry. On the collapsed icon rail it becomes a flyout menu instead. */
function Branch({ group, current }: { group: NavGroup; current?: string }) {
  const t = useT();
  const { state, isMobile, setOpenMobile } = useSidebar();
  const active = group.items.some((i) => i.href === current);
  const Icon = group.icon;

  if (state === "collapsed" && !isMobile) {
    return (
      <SidebarMenuItem>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <SidebarMenuButton isActive={active} aria-label={t(group.title)}><Icon /><span>{t(group.title)}</span></SidebarMenuButton>
          </DropdownMenuTrigger>
          <DropdownMenuContent side="right" align="start" sideOffset={4} className="max-h-[70vh] min-w-52 overflow-y-auto">
            <DropdownMenuLabel>{t(group.title)}</DropdownMenuLabel>
            {group.items.map((item) => (
              <DropdownMenuItem key={item.href} asChild className={item.href === current ? "bg-accent text-accent-foreground" : undefined}>
                <Link href={item.href}><item.icon />{t(item.label)}</Link>
              </DropdownMenuItem>
            ))}
          </DropdownMenuContent>
        </DropdownMenu>
      </SidebarMenuItem>
    );
  }

  return (
    // Keyed on `active` so the group holding the current page opens when you navigate into it.
    <Collapsible key={String(active)} asChild defaultOpen={active} className="group/collapsible">
      <SidebarMenuItem>
        <CollapsibleTrigger asChild>
          <SidebarMenuButton>
            <Icon /><span>{t(group.title)}</span>
            <ChevronRight className="ml-auto transition-transform duration-200 group-data-[state=open]/collapsible:rotate-90" />
          </SidebarMenuButton>
        </CollapsibleTrigger>
        <CollapsibleContent>
          <SidebarMenuSub>
            {group.items.map((item) => (
              <SidebarMenuSubItem key={item.href}>
                <SidebarMenuSubButton asChild isActive={item.href === current}>
                  <Link href={item.href} aria-current={item.href === current ? "page" : undefined} onClick={() => setOpenMobile(false)}><item.icon /><span>{t(item.label)}</span></Link>
                </SidebarMenuSubButton>
              </SidebarMenuSubItem>
            ))}
          </SidebarMenuSub>
        </CollapsibleContent>
      </SidebarMenuItem>
    </Collapsible>
  );
}

export function AppSidebar({ user, summary, unread }: { user: User; summary: Summary; unread: number }) {
  const t = useT();
  const path = usePathname();
  const { setOpenMobile, isMobile } = useSidebar();
  const current = activeItem(path)?.href;
  useEffect(() => { setOpenMobile(false); }, [path, setOpenMobile]);

  return (
    <Sidebar variant="inset" collapsible="icon">
      <SidebarHeader>
        <Link href="/overview" aria-label="MetroVPS dashboard" className="flex h-12 items-center rounded-md px-2 group-data-[collapsible=icon]:justify-center group-data-[collapsible=icon]:px-0">
          <Logo className="w-34 group-data-[collapsible=icon]:!hidden" />
          <LogoMark className="hidden size-8 group-data-[collapsible=icon]:block" />
        </Link>
      </SidebarHeader>
      <SidebarContent>
        {SECTIONS.map((section) => (
          <SidebarGroup key={section}>
            <SidebarGroupLabel>{t(section)}</SidebarGroupLabel>
            <SidebarMenu>
              {GROUPS.filter((g) => g.section === section).map((group) =>
                // The first section is short enough to list flat.
                section === "General" ? group.items.map((item) => (
                  <SidebarMenuItem key={item.href}>
                    <SidebarMenuButton asChild isActive={item.href === current} tooltip={t(item.label)}>
                      <Link href={item.href} aria-current={item.href === current ? "page" : undefined}>
                        <item.icon /><span>{t(item.label)}</span>
                        {item.href === "/notifications" && unread > 0 && <Badge className="ml-auto h-5 rounded-full px-1.5 group-data-[collapsible=icon]:hidden">{unread}</Badge>}
                      </Link>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                )) : <Branch key={group.title} group={group} current={current} />,
              )}
            </SidebarMenu>
          </SidebarGroup>
        ))}
      </SidebarContent>
      <SidebarFooter>
        <SidebarMenu>
          <SidebarMenuItem>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <SidebarMenuButton size="lg" className="data-[state=open]:bg-sidebar-accent">
                  <UserAvatar name={user.name} />
                  <span className="grid flex-1 text-left leading-tight">
                    <span className="truncate text-sm font-semibold">{user.name}</span>
                    <span className="truncate text-xs text-muted-foreground">{user.email}</span>
                  </span>
                  <ChevronsUpDown className="ml-auto" />
                </SidebarMenuButton>
              </DropdownMenuTrigger>
              <UserMenuContent user={user} summary={summary} side={isMobile ? "bottom" : "right"} />
            </DropdownMenu>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarFooter>
      <SidebarRail />
    </Sidebar>
  );
}
