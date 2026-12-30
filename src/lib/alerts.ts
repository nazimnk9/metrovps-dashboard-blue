import type { Route } from "next";
import { domainStage, isOverdue } from "./policy";
import type { Account } from "./types";

export interface Alert { id: string; text: string; href: Route; read: boolean }

/** Everything that wants the user's attention, derived from the account. */
export function alertsFor(a: Account): Alert[] {
  const list: Omit<Alert, "read">[] = [
    ...a.invoices.filter((i) => i.status === "unpaid").map((i) => ({ id: `inv-${i.id}${isOverdue(i) ? "-late" : ""}`, text: `Invoice ${i.id} is ${isOverdue(i) ? "overdue" : "unpaid"}`, href: "/billing" as Route })),
    ...a.domains.flatMap((d) => {
      const stage = domainStage(d.nextDue);
      const text = { expiring: "expires soon", grace: "has expired: renew now", redemption: "is in redemption", expired: "has been released" };
      return stage === "active" ? [] : [{ id: `dom-${d.name}-${stage}`, text: `${d.name} ${text[stage]}`, href: "/domains" as Route }];
    }),
    ...a.tickets.filter((t) => t.status === "answered").map((t) => ({ id: `tkt-${t.id}-${t.updated}`, text: `Support replied: ${t.subject}`, href: `/support/${t.id}` as Route })),
    ...a.services.filter((s) => s.status === "stopped").map((s) => ({ id: `off-${s.id}`, text: `${s.hostname} is ${s.suspended ? "suspended" : "stopped"}`, href: `/servers/${s.id}` as Route })),
    ...a.alertRules.flatMap((r) => {
      const s = a.services.find((x) => x.id === r.serviceId);
      const value = s ? (r.metric === "cpu" ? s.cpu.at(-1) ?? 0 : r.metric === "ram" ? s.ramUsed : s.diskUsed) : 0;
      return s && value >= r.threshold ? [{ id: `rule-${r.id}`, text: `${s.hostname}: ${r.metric.toUpperCase()} at ${value}%`, href: "/monitoring" as Route }] : [];
    }),
    ...(a.twoFactor.enabled ? [] : [{ id: "2fa", text: "Turn on two-factor authentication", href: "/security/2fa" as Route }]),
  ];
  return list.map((x) => ({ ...x, read: a.readAlerts.includes(x.id) }));
}
