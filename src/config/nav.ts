import type { Route } from "next";
import {
  Activity, AppWindow, ArrowLeftRight, Bell, BookOpen, Boxes, Briefcase, Cable, ChartColumn, Cloud, CreditCard, Database, FileText,
  Fingerprint, FolderKanban, Forward, Gamepad2, Gauge, Gift, Globe, HardDrive, History, House, KeyRound, LayoutDashboard, LayoutGrid,
  LifeBuoy, List, Lock, LogsIcon, Mail, MessageSquare, Monitor, MonitorSmartphone, Network, Package, PlusCircle, Receipt, Repeat, Server,
  ServerCog, Shield, ShieldCheck, ShieldHalf, SquareTerminal, Ticket, Timer, Upload, User, Users, Webhook, Wrench, Zap,
  type LucideIcon,
} from "lucide-react";
import { RESOURCES, RESOURCE_IDS, type ResourceKind } from "@/lib/resources";

export interface NavItem { href: Route; label: string; icon: LucideIcon }
export type NavSection = "General" | "Infrastructure" | "Business" | "Account";
export interface NavGroup { title: string; section: NavSection; icon: LucideIcon; items: NavItem[] }

const item = (href: string, label: string, icon: LucideIcon): NavItem => ({ href: href as Route, label, icon });

/** One icon per product kind; anything new falls back to a box. */
const PRODUCT_ICONS: Record<string, LucideIcon> = {
  "load-balancers": Network, networks: Cable, storage: Package, databases: Database, kubernetes: Boxes, apps: LayoutGrid,
  images: HardDrive, dedicated: ServerCog, autoscaling: ChartColumn, registry: Package, functions: Zap, vpn: Shield, ddos: ShieldCheck,
  licenses: KeyRound, managed: LifeBuoy, migrations: ArrowLeftRight, ftp: Upload, forwarders: Forward, channels: Bell,
  "backup-policies": History, colocation: Server, "game-servers": Gamepad2, rdp: MonitorSmartphone, forwarding: Forward,
  nameservers: ServerCog, "secondary-dns": Network, "status-pages": Activity, "log-drains": LogsIcon, scripts: SquareTerminal,
  hosting: AppWindow, email: Mail, ssl: Lock, cdn: Zap, transfers: Repeat, uptime: Gauge, schedules: Timer, projects: FolderKanban,
};

export const productIcon = (kind: string): LucideIcon => PRODUCT_ICONS[kind] ?? Package;

const products = (group: ResourceKind["group"]) =>
  RESOURCE_IDS.filter((k) => RESOURCES[k].group === group).map((k) => item(`/cloud/${k}`, RESOURCES[k].title, productIcon(k)));

export const GROUPS: NavGroup[] = [
  {
    title: "Home", section: "General", icon: House,
    items: [item("/overview", "Dashboard", LayoutDashboard), item("/all", "All Services", LayoutGrid), item("/notifications", "Notifications", Bell),
      item("/activity", "Activity Log", History), item("/status", "System Status", Activity), item("/reports", "Reports & Export", ChartColumn)],
  },
  {
    title: "Compute", section: "Infrastructure", icon: Server,
    items: [item("/servers", "Servers", Server), item("/deploy", "Order Server", PlusCircle), item("/volumes", "Volumes", HardDrive), item("/backups", "Backups", History),
      item("/firewalls", "Firewalls", Shield), item("/ips", "IP Addresses", Network), item("/monitoring", "Monitoring", Monitor), item("/tools", "Toolbox", Wrench)],
  },
  { title: "Cloud", section: "Infrastructure", icon: Cloud, items: products("Cloud") },
  { title: "Web", section: "Infrastructure", icon: AppWindow, items: products("Web") },
  { title: "Automate", section: "Infrastructure", icon: Timer, items: products("Automation") },
  { title: "Domains", section: "Infrastructure", icon: Globe, items: [item("/domains", "My Domains", Globe), item("/domains/register", "Register Domain", PlusCircle), item("/dns", "DNS Zones", Network)] },
  {
    title: "Billing", section: "Business", icon: CreditCard,
    items: [item("/billing", "Invoices", FileText), item("/billing/add-funds", "Add Funds", CreditCard), item("/billing/transactions", "Transactions", List),
      item("/billing/payment-methods", "Payment Methods", Receipt), item("/billing/usage", "Usage & Budget", ChartColumn), item("/billing/renewals", "Renewals", Repeat), item("/referrals", "Refer & Earn", Gift)],
  },
  { title: "Reseller", section: "Business", icon: Briefcase, items: [item("/b2b", "B2B Dashboard", Briefcase), item("/b2b/ledger", "B2B Ledger", List), item("/b2b/transfer", "Transfer Credit", ArrowLeftRight), item("/b2b/api", "B2B API", KeyRound)] },
  {
    title: "Security", section: "Account", icon: ShieldHalf,
    items: [item("/security/2fa", "Two-Factor Auth", ShieldCheck), item("/security/ssh-keys", "SSH Keys", KeyRound), item("/security/passkeys", "Passkeys", Fingerprint),
      item("/security/sessions", "Sessions", MonitorSmartphone), item("/developers", "API & Webhooks", Webhook)],
  },
  { title: "Support", section: "Account", icon: LifeBuoy, items: [item("/support", "My Tickets", Ticket), item("/support/new", "Open Ticket", MessageSquare), item("/support/knowledge", "Knowledge Base", BookOpen)] },
  { title: "Account", section: "Account", icon: User, items: [item("/settings", "My Profile", User), item("/settings/password", "Change Password", Lock), item("/team", "Team Members", Users), item("/limits", "Limits & Quotas", Gauge), item("/verification", "Verification", ShieldCheck)] },
];

export const SECTIONS: NavSection[] = ["General", "Infrastructure", "Business", "Account"];
export const NAV = GROUPS.flatMap((g) => g.items);

/** The most specific menu entry that matches the current path. */
export const activeItem = (path: string) =>
  NAV.filter((n) => path === n.href || path.startsWith(`${n.href}/`)).sort((a, b) => b.href.length - a.href.length)[0];
