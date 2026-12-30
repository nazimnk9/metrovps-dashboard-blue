import type { LedgerEntry } from "./types";

/** One period of a chart: open, high, low, close, and optionally how much moved in it. */
export interface Candle { label: string; o: number; h: number; l: number; c: number; v?: number }

/** Candles from one reading per period: each opens where the last one closed. */
export const fromValues = (values: number[], label: (i: number) => string): Candle[] =>
  values.map((c, i) => {
    const o = values[i - 1] ?? c;
    return { label: label(i), o, h: Math.max(o, c), l: Math.min(o, c), c };
  });

/** Sample percentage history: the same seed always draws the same candles, ending at the current value. */
export function sampleCandles(seed: string, end: number, points: number, label: (i: number) => string): Candle[] {
  let n = [...seed].reduce((h, ch) => (Math.imul(h, 31) + ch.charCodeAt(0)) >>> 0, 7);
  const random = () => (n = (Math.imul(n, 1664525) + 1013904223) >>> 0) / 2 ** 32;
  const clamp = (x: number) => Math.round(Math.min(100, Math.max(0, x)));
  // Walk backwards from now, drifting back towards the current value so it stays believable.
  const closes = [end];
  for (let i = 1; i <= points; i++) closes.unshift(clamp(closes[0]! + (random() - 0.5) * 16 + (end - closes[0]!) * 0.2));
  return closes.slice(1).map((c, i) => {
    const o = closes[i]!;
    return { label: label(i), o, c, h: clamp(Math.max(o, c) + random() * 7), l: clamp(Math.min(o, c) - random() * 7), v: Math.round(20 + random() * 60 + Math.abs(c - o) * 4) };
  });
}

/** Real candles from the ledger: one per day with movement. Volume is the money that moved. */
export function balanceCandles(ledger: LedgerEntry[]): Candle[] {
  const days = new Map<string, Candle>();
  for (const entry of [...ledger].sort((a, b) => a.at.localeCompare(b.at))) {
    const day = entry.at.slice(0, 10);
    const before = entry.balance + (entry.type === "credit" ? -entry.amount : entry.amount);
    const candle = days.get(day) ?? { label: new Date(`${day}T00:00:00Z`).toLocaleDateString("en-GB", { day: "numeric", month: "short", timeZone: "UTC" }), o: before, h: before, l: before, c: before, v: 0 };
    candle.c = entry.balance;
    candle.h = Math.max(candle.h, entry.balance);
    candle.l = Math.min(candle.l, entry.balance);
    candle.v = (candle.v ?? 0) + entry.amount;
    days.set(day, candle);
  }
  return [...days.values()];
}
