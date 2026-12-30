import "server-only";
import { DOMAIN_PRICE, LIMITS, money, PLANS } from "@/lib/catalog";
import {
  daysPast, DOMAIN_LIFE, domainStage, DUNNING, isOverdue, lateFeeDue, OVERAGE, REFERRAL, round2, slaCredit, suspensionDue, uptimeFor,
} from "@/lib/policy";
import type { Account, ActivityKind, Incident, Invoice, Service } from "@/lib/types";

export interface Billing {
  log: (a: Account, kind: ActivityKind, action: string, detail: string, href?: string) => void;
  invoice: (a: Account, service: string, amount: number, payNow: boolean, extra?: Partial<Invoice>) => boolean;
  /** Puts money back into the personal or reseller wallet. */
  credit: (a: Account, b2b: boolean, amount: number, reference: string, description: string) => void;
}

const monthOf = (iso: string) => iso.slice(0, 7);

/** Traffic beyond the plan quota, one invoice each time another block is crossed. */
function billOverage(a: Account, { invoice, log }: Billing) {
  const month = monthOf(new Date().toISOString());
  for (const s of a.services) {
    const quota = PLANS.find((p) => p.name === s.plan && p.processor === s.processor)?.bandwidth;
    if (!quota || s.suspended) continue;
    const blocks = Math.ceil(Math.max(0, (s.trafficUsed ?? 0) - quota) / OVERAGE.blockGb);
    const billed = s.overage?.month === month ? s.overage.blocks : 0;
    if (blocks <= billed) continue;
    s.overage = { month, blocks };
    const gb = (blocks - billed) * OVERAGE.blockGb;
    invoice(a, `Bandwidth overage - ${s.hostname} (${gb} GB)`, gb * OVERAGE.perGb, a.autoApplyCredit, { serviceId: s.id, noCommission: true, b2b: !!s.reseller });
    log(a, "billing", "Bandwidth overage billed", `${s.hostname} · ${gb} GB over ${quota} GB`, "/billing");
  }
}

function autoRenewDomains(a: Account, { invoice, log }: Billing) {
  for (const d of a.domains) {
    const stage = domainStage(d.nextDue);
    const due = daysPast(d.nextDue) > -DOMAIN_LIFE.autoRenewDays && (stage === "expiring" || stage === "grace");
    if (!d.autoRenew || !due || a.balance < DOMAIN_PRICE) continue;
    invoice(a, `Domain renewal - ${d.name}`, DOMAIN_PRICE, true);
    d.nextDue = new Date(Date.parse(d.nextDue) + 365 * 86_400_000).toISOString();
    log(a, "domain", "Domain renewed automatically", d.name, "/domains");
  }
}

function monthlyFee(s: Service) {
  return s.cycle === "yearly" ? s.price / 12 : s.cycle === "hourly" ? s.price * 720 : s.price;
}

/** Credits for months that have ended, once per server and month. */
function creditSla(a: Account, incidents: Incident[], { credit, log }: Billing) {
  const current = monthOf(new Date().toISOString());
  for (const s of a.services) {
    // A server with an overdue bill is credited after it is paid.
    if (a.invoices.some((i) => i.serviceId === s.id && isOverdue(i))) continue;
    const mine = incidents.filter((i) => i.region === s.region && monthOf(i.at) < current && (!s.createdAt || s.createdAt < i.at));
    for (const month of new Set(mine.map((i) => monthOf(i.at)))) {
      const key = `${month}:${s.id}`;
      if (a.slaCredits.some((c) => c.key === key)) continue;
      const uptime = uptimeFor(month, mine.filter((i) => monthOf(i.at) === month).reduce((n, i) => n + i.minutes, 0));
      const amount = round2(monthlyFee(s) * slaCredit(uptime));
      if (!amount || (!s.reseller && a.balance + amount > LIMITS.maxBalance)) continue;
      a.slaCredits.push({ key, month, server: s.hostname, uptime, amount });
      credit(a, !!s.reseller, amount, "SLA", `SLA credit for ${s.hostname}, ${month}`);
      log(a, "billing", "SLA credit added", `${money(amount)} · ${s.hostname} (${uptime.toFixed(2)}% uptime)`, "/status");
    }
  }
}

/** Commission that has cleared the hold, less reversals, less what was already paid out. */
function releaseCommission(a: Account, { log }: Billing) {
  const cleared = a.commissions.filter((c) => c.amount < 0 || daysPast(c.at) >= REFERRAL.holdDays).reduce((n, c) => n + c.amount, 0);
  const payable = Math.min(cleared - a.commissionPaid, LIMITS.maxBalance - a.balance);
  if (payable <= 0) return;
  a.balance += payable;
  a.commissionPaid += payable;
  log(a, "billing", "Referral credit added", `${money(payable)} to personal wallet`, "/referrals");
}

/**
 * Brings an account up to date: overage, renewals, late fees, suspension, SLA credit and referral payouts.
 * Safe to run any number of times. The mock runs it on every read; a real backend would run it on a schedule.
 */
export function settle(a: Account, incidents: Incident[], billing: Billing) {
  const { log } = billing;
  billOverage(a, billing);
  autoRenewDomains(a, billing);
  for (const inv of a.invoices) {
    if (!lateFeeDue(inv)) continue;
    inv.lateFee = Math.round(inv.amount * DUNNING.lateFeeRate);
    inv.amount += inv.lateFee;
    log(a, "billing", "Late fee added", `${inv.id} · ${money(inv.lateFee)}`, `/invoice/${inv.id}`);
  }
  for (const s of a.services) {
    const owing = a.invoices.some((i) => i.serviceId === s.id && suspensionDue(i));
    if (owing === !!s.suspended) continue;
    s.suspended = owing;
    s.status = owing ? "stopped" : "running";
    log(a, "server", owing ? "Server suspended" : "Server reactivated", `${s.hostname} · ${owing ? "invoice overdue" : "overdue invoice paid"}`, `/servers/${s.id}`);
  }
  creditSla(a, incidents, billing);
  releaseCommission(a, billing);
}
