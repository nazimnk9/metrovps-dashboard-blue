"use client";
import { useState } from "react";
import { cn } from "cn";
import { TradingChart } from "@/components/shared/trading-chart";
import { useT } from "@/components/i18n";
import { sampleCandles } from "@/lib/candles";

const RANGES = [["24h", 48], ["7d", 56], ["30d", 60]] as const;
type Range = (typeof RANGES)[number][0];

/** How long ago each candle was, newest on the right. */
const ago = (range: Range, points: number) => (i: number) => {
  const back = points - 1 - i;
  if (!back) return "now";
  return range === "24h" ? `-${+(back / 2).toFixed(1)}h` : range === "7d" ? `-${+(back / 8).toFixed(1)}d` : `-${+(back / 2).toFixed(1)}d`;
};

export function UsageHistory({ seed, cpu, ram, traffic }: { seed: string; cpu: number; ram: number; traffic: number }) {
  const [range, setRange] = useState<Range>("24h");
  const [metric, setMetric] = useState("CPU");
  const t = useT();
  const points = RANGES.find((r) => r[0] === range)![1];
  const metrics = ([["CPU", cpu], ["Memory", ram], ["Traffic", traffic]] as const).map(([label, value]) => {
    const data = sampleCandles(`${seed}${label}${range}`, value, points, ago(range, points));
    return { label, value, data, change: value - data[0]!.o };
  });
  const active = metrics.find((m) => m.label === metric)!;
  return (
    <div>
      {/* A watchlist: each metric is a ticker, and picking one loads it into the chart. */}
      <div className="mb-4 grid grid-cols-3 gap-2">
        {metrics.map((m) => (
          <button key={m.label} type="button" aria-pressed={metric === m.label} onClick={() => setMetric(m.label)}
            className={cn("min-w-0 rounded-2xl border p-3 text-left transition-all", metric === m.label ? "border-primary bg-accent shadow-soft" : "bg-background/60 hover:border-primary/50")}>
            <span className="eyebrow block truncate">{t(m.label)}</span>
            <span className="flex flex-wrap items-baseline justify-between gap-x-2 font-mono tabular-nums">
              <b className="text-xl">{m.value}%</b>
              <span className={cn("text-[11px] font-bold", m.change > 0 ? "text-success" : m.change < 0 ? "text-destructive" : "text-muted-foreground")}>{m.change > 0 ? "▲" : m.change < 0 ? "▼" : "●"} {Math.abs(m.change)}%</span>
            </span>
          </button>
        ))}
      </div>
      <TradingChart
        data={active.data} title={active.label} volume="Vol" height={360}
        toolbar={
          <div className="flex gap-1 rounded-full border bg-background/60 p-1">
            {RANGES.map(([id]) => (
              <button key={id} type="button" aria-pressed={range === id} onClick={() => setRange(id)}
                className={cn("h-7 rounded-full px-3 font-mono text-[11px] font-bold uppercase transition-colors", range === id ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:bg-accent")}>{id}</button>
            ))}
          </div>
        }
      />
    </div>
  );
}
