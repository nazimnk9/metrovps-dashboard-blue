// Money and lifecycle rules. Figures are sample values; change them here. No I/O, so they are easy to test.
import type { Cycle, Invoice, LedgerEntry } from "./types";

const DAY = 86_400_000;

/** What happens to an invoice that stays unpaid, counted in days after its due date. */
export const DUNNING = { graceDays: 3, lateFeeRate: 0.05, suspendAfterDays: 7 };

/** Referral commission on what a referred customer pays. Held before release so refunds can be netted off. */
export const REFERRAL = { rate: 0.1, holdDays: 30, windowDays: 365 };

export const daysPast = (iso: string, now = Date.now()) => (now - Date.parse(iso)) / DAY;
export const isOverdue = (i: Invoice, now = Date.now()) => i.status === "unpaid" && daysPast(i.due, now) > 0;
export const lateFeeDue = (i: Invoice, now = Date.now()) => i.status === "unpaid" && !i.lateFee && daysPast(i.due, now) > DUNNING.graceDays;
export const suspensionDue = (i: Invoice, now = Date.now()) => i.status === "unpaid" && daysPast(i.due, now) > DUNNING.suspendAfterDays;
export const suspendsAt = (i: Invoice) => new Date(Date.parse(i.due) + DUNNING.suspendAfterDays * DAY).toISOString();

const TERM_DAYS: Record<Exclude<Cycle, "hourly">, number> = { monthly: 30, yearly: 365 };

/**
 * Amount to charge (positive) or credit (negative) when the price changes part-way through a billed term.
 * Hourly servers are metered, so nothing is settled up front.
 */
export function proration(oldPrice: number, newPrice: number, cycle: Cycle, nextDue: string, now = Date.now()) {
  if (cycle === "hourly") return 0;
  const left = Math.min(1, Math.max(0, -daysPast(nextDue, now) / TERM_DAYS[cycle]));
  return Math.round((newPrice - oldPrice) * left);
}

export const round2 = (n: number) => Math.round(n * 100) / 100;

// Coupons. The discount stays on the server for as long as it lives, including after a resize.
export interface Coupon { code: string; percent: number; perAccount: number; totalUses?: number; expires?: string; firstOrderOnly?: boolean }
export const COUPONS: Coupon[] = [
  { code: "DEMO10", percent: 0.1, perAccount: 5 },
  { code: "WELCOME25", percent: 0.25, perAccount: 1, firstOrderOnly: true },
  { code: "EID20", percent: 0.2, perAccount: 1, totalUses: 100, expires: "2027-04-30T23:59:59+06:00" },
];
export function couponError(c: Coupon | undefined, use: { mine: number; total: number; hasOrdered: boolean }, now = Date.now()) {
  if (!c) return "That coupon is not valid.";
  if (c.expires && Date.parse(c.expires) < now) return "That coupon has expired.";
  if (c.totalUses !== undefined && use.total >= c.totalUses) return "That coupon has been used up.";
  if (c.firstOrderOnly && use.hasOrdered) return "That coupon is only for your first order.";
  if (use.mine >= c.perAccount) return "You have already used that coupon.";
  return null;
}

/** The discount a server carries: reseller pricing, or else a coupon or retention offer. */
export const discountOf = (s: { reseller?: { discount: number }; discount?: { percent: number } }) => s.reseller?.discount ?? s.discount?.percent ?? 0;

// Reseller tiers. Bonus points are added to the base commission for new orders.
export const TIERS = [{ name: "Standard", min: 0, bonus: 0 }, { name: "Silver", min: 5000, bonus: 0.02 }, { name: "Gold", min: 15000, bonus: 0.05 }];
/** Reseller orders in the last 30 days, less refunds. */
export const resellerSales = (ledger: LedgerEntry[], now = Date.now()) =>
  Math.max(0, ledger.filter((l) => daysPast(l.at, now) <= 30).reduce((n, l) =>
    n + (l.type === "debit" && l.reference.startsWith("Order") ? l.amount : l.type === "credit" && l.reference === "Refund" ? -l.amount : 0), 0));
export const tierFor = (sales: number) => TIERS.findLast((t) => sales >= t.min)!;

// SLA: share of the monthly fee credited, by the uptime a region reached in a calendar month.
export const SLA = [{ below: 95, credit: 1 }, { below: 99, credit: 0.25 }, { below: 99.9, credit: 0.1 }];
export const slaCredit = (uptime: number) => SLA.find((t) => uptime < t.below)?.credit ?? 0;
export const uptimeFor = (month: string, downMinutes: number) => {
  const days = new Date(Date.UTC(Number(month.slice(0, 4)), Number(month.slice(5, 7)), 0)).getUTCDate();
  return 100 * (1 - downMinutes / (days * 1440));
};

/** Traffic above the plan quota is billed in blocks. */
export const OVERAGE = { perGb: 2, blockGb: 100 };

export const RETENTION = { percent: 0.2, code: "STAY20" };
export const CANCEL_REASONS = ["Too expensive", "Missing features", "Performance problems", "Moving to another provider", "No longer needed"] as const;
export const canOfferRetention = (used: boolean | undefined, s: { reseller?: unknown; suspended?: boolean; discount?: { percent: number } }) =>
  !used && !s.reseller && !s.suspended && (s.discount?.percent ?? 0) < RETENTION.percent;

export const DOMAIN_LIFE = { remindDays: 30, autoRenewDays: 7, graceDays: 30, redemptionDays: 30, redemptionFee: 2000 };
export type DomainStage = "active" | "expiring" | "grace" | "redemption" | "expired";
export function domainStage(nextDue: string, now = Date.now()): DomainStage {
  const past = daysPast(nextDue, now);
  if (past <= -DOMAIN_LIFE.remindDays) return "active";
  if (past <= 0) return "expiring";
  if (past <= DOMAIN_LIFE.graceDays) return "grace";
  return past <= DOMAIN_LIFE.graceDays + DOMAIN_LIFE.redemptionDays ? "redemption" : "expired";
}
