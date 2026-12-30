"use client";
import { useEffect, useId, useRef, useState } from "react";
import { AreaChart, CandlestickChart, ChartColumn, ChartLine } from "lucide-react";
import { cn } from "cn";
import { useT } from "@/components/i18n";
import type { Candle } from "@/lib/candles";

export type ChartKind = "candles" | "area" | "line" | "bars";
const KINDS = { candles: ["Candles", CandlestickChart], area: ["Area", AreaChart], line: ["Line", ChartLine], bars: ["Bars", ChartColumn] } as const;
const AVERAGE = 7;

const money = (n: number) => `৳${Math.round(n).toLocaleString("en-US")}`;
const compact = (n: number) => (Math.abs(n) >= 1000 ? `${+(n / 1000).toFixed(1)}k` : `${+n.toFixed(1)}`);

/** Round numbers for the price axis. */
function scale(min: number, max: number, count: number) {
  const span = max - min || Math.abs(max) || 1;
  const rough = span / count;
  const power = 10 ** Math.floor(Math.log10(rough));
  const step = power * ([1, 2, 2.5, 5, 10].find((m) => m * power >= rough) ?? 10);
  const low = Math.floor(min / step) * step;
  const high = Math.ceil(max / step) * step || low + step;
  return { low, high, ticks: Array.from({ length: Math.round((high - low) / step) + 1 }, (_, i) => low + i * step) };
}

/**
 * A market-terminal chart: price axis on the right, last-value tag, crosshair with a readout,
 * moving average and an optional volume pane. Rising periods are hollow green, falling ones solid red,
 * so direction does not depend on colour alone.
 */
export function TradingChart({ data, title, unit = "%", kinds = ["candles", "area", "line"], height = 320, compact: mini, volume, toolbar }: {
  data: Candle[]; title: string; unit?: "%" | "৳"; kinds?: ChartKind[]; height?: number; compact?: boolean; volume?: string; toolbar?: React.ReactNode;
}) {
  const t = useT();
  const id = useId().replace(/:/g, "");
  const box = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(600);
  const [kind, setKind] = useState<ChartKind>(kinds[0]!);
  const [average, setAverage] = useState(!mini);
  const [hover, setHover] = useState<number | null>(null);

  useEffect(() => {
    const element = box.current;
    if (!element) return;
    const observer = new ResizeObserver(([entry]) => setWidth(Math.max(200, Math.round(entry!.contentRect.width))));
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  const show = (n: number) => (unit === "৳" ? money(n) : `${Math.round(n)}%`);
  const gutter = unit === "৳" ? 58 : 42;
  const plot = width - gutter;
  const axis = 20;
  const hasVolume = !mini && !!volume && data.some((d) => d.v);
  const volumeHeight = hasVolume ? Math.round(height * 0.18) : 0;
  const priceHeight = height - axis - volumeHeight;

  const means = data.map((_, i) => (i < AVERAGE - 1 ? null : data.slice(i - AVERAGE + 1, i + 1).reduce((n, d) => n + d.c, 0) / AVERAGE));
  const lows = data.map((d) => (kind === "candles" ? d.l : d.c));
  const highs = data.map((d) => (kind === "candles" ? d.h : d.c));
  // Money starts at zero; load is zoomed to what actually happened, inside 0–100.
  let min = unit === "৳" ? 0 : Math.max(0, Math.min(...lows) - 5);
  let max = unit === "৳" ? Math.max(1, ...highs) * 1.08 : Math.min(100, Math.max(...highs) + 5);
  if (kind === "bars") min = 0;
  if (!data.length) [min, max] = [0, 100];
  const { low, high, ticks } = scale(min, max, mini ? 3 : 5);
  const y = (value: number) => 8 + (1 - (value - low) / (high - low)) * (priceHeight - 16);
  const step = plot / Math.max(1, data.length);
  const x = (i: number) => step * (i + 0.5);
  const body = Math.max(2, Math.min(mini ? 9 : 14, step * 0.64));

  const path = (values: (number | null)[]) => values.reduce<string>((d, v, i) => (v === null ? d : `${d}${d ? "L" : "M"}${x(i).toFixed(1)},${y(v).toFixed(1)}`), "");
  const line = path(data.map((d) => d.c));
  const last = data.at(-1);
  const active = hover === null ? data.length - 1 : Math.min(hover, data.length - 1);
  const shown = data[active];
  const change = shown ? shown.c - shown.o : 0;
  const up = (d: Candle) => d.c >= d.o;
  const every = Math.max(1, Math.ceil(data.length / Math.max(2, Math.floor(plot / 62))));
  const maxVolume = Math.max(1, ...data.map((d) => d.v ?? 0));

  const move = (event: React.PointerEvent<SVGSVGElement>) => {
    const bounds = event.currentTarget.getBoundingClientRect();
    const at = ((event.clientX - bounds.left) / bounds.width) * width;
    setHover(Math.max(0, Math.min(data.length - 1, Math.floor(at / step))));
  };
  const keys = (event: React.KeyboardEvent) => {
    if (event.key === "Escape") return setHover(null);
    if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
    event.preventDefault();
    setHover(Math.max(0, Math.min(data.length - 1, active + (event.key === "ArrowLeft" ? -1 : 1))));
  };

  const tag = (value: number, className: string) => (
    <g>
      <rect x={plot + 2} y={y(value) - 9} width={gutter - 3} height={18} rx={5} className={className} />
      <text x={plot + 2 + (gutter - 3) / 2} y={y(value) + 3.5} textAnchor="middle" className="fill-background font-mono text-[10px] font-bold">{show(value)}</text>
    </g>
  );

  const toggle = "grid h-7 min-w-7 place-items-center rounded-full px-2 text-[11px] font-bold transition-colors";

  return (
    <figure className="w-full min-w-0">
      {!mini && (
        <div className="mb-3 flex flex-wrap items-center gap-2">
          {toolbar}
          <div className="ml-auto flex items-center gap-1 rounded-full border bg-background/60 p-1">
            {kinds.map((k) => {
              const [label, Icon] = KINDS[k];
              return <button key={k} type="button" aria-label={t(label)} title={t(label)} aria-pressed={kind === k} onClick={() => setKind(k)} className={cn(toggle, kind === k ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:bg-accent")}><Icon className="size-4" /></button>;
            })}
            {data.length >= AVERAGE && <button type="button" aria-pressed={average} onClick={() => setAverage(!average)} className={cn(toggle, "font-mono", average ? "bg-accent text-primary" : "text-muted-foreground hover:bg-accent")}>MA {AVERAGE}</button>}
          </div>
        </div>
      )}

      {!mini && shown && (
        <dl aria-live="polite" className="mb-2 flex flex-wrap items-baseline gap-x-4 gap-y-1 font-mono text-[11px] text-muted-foreground tabular-nums">
          <div className="font-bold text-foreground"><dt className="sr-only">{t("Period")}</dt><dd>{shown.label}</dd></div>
          {(kind === "candles" ? ([["O", "Open", shown.o], ["H", "High", shown.h], ["L", "Low", shown.l], ["C", "Close", shown.c]] as const) : ([["", title, shown.c]] as const)).map(([short, long, value]) => (
            <div key={long} className="flex gap-1"><dt title={t(long)}>{short || t(long)}</dt><dd className="font-bold text-foreground">{show(value)}</dd></div>
          ))}
          <div className={cn("font-bold", change > 0 ? "text-success" : change < 0 ? "text-destructive" : "")}>
            <dt className="sr-only">{t("Change")}</dt><dd>{change > 0 ? "▲" : change < 0 ? "▼" : "●"} {show(Math.abs(change))}</dd>
          </div>
          {hasVolume && <div className="flex gap-1"><dt>{t(volume!)}</dt><dd className="font-bold text-foreground">{unit === "৳" ? money(shown.v ?? 0) : (shown.v ?? 0).toLocaleString("en-US")}</dd></div>}
          {average && means[active] != null && <div className="flex gap-1 text-warning"><dt>MA {AVERAGE}</dt><dd className="font-bold">{show(means[active]!)}</dd></div>}
        </dl>
      )}

      <div ref={box} className={cn("w-full overflow-hidden rounded-2xl border bg-background/50", !mini && "p-1")}>
        <svg
          viewBox={`0 0 ${width} ${height}`} width="100%" height={height} role="img" tabIndex={0}
          aria-label={last ? `${t(title)}: ${data.length}, ${show(data[0]!.c)} → ${show(last.c)}` : t(title)}
          onPointerMove={move} onPointerDown={move} onPointerLeave={() => setHover(null)} onKeyDown={keys} onBlur={() => setHover(null)}
          className="block touch-pan-y cursor-crosshair select-none outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <defs>
            <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="var(--chart-1)" stopOpacity={0.34} />
              <stop offset="100%" stopColor="var(--chart-1)" stopOpacity={0} />
            </linearGradient>
          </defs>

          {ticks.map((value) => (
            <g key={value}>
              <line x1={0} x2={plot} y1={y(value)} y2={y(value)} className="stroke-border" />
              <text x={plot + 6} y={y(value) + 3.5} className="fill-muted-foreground font-mono text-[10px]">{unit === "৳" ? compact(value) : show(value)}</text>
            </g>
          ))}
          {data.map((d, i) => (data.length - 1 - i) % every === 0 && (
            <g key={i}>
              <line x1={x(i)} x2={x(i)} y1={0} y2={height - axis} className="stroke-border" strokeDasharray="2 4" />
              <text x={Math.max(22, Math.min(plot - 22, x(i)))} y={height - 6} textAnchor="middle" className="fill-muted-foreground font-mono text-[10px]">{d.label}</text>
            </g>
          ))}
          <line x1={plot} x2={plot} y1={0} y2={height - axis} className="stroke-input" />

          {hasVolume && data.map((d, i) => {
            const size = ((d.v ?? 0) / maxVolume) * (volumeHeight - 4);
            return <rect key={i} x={x(i) - body / 2} y={height - axis - size} width={body} height={size} className={up(d) ? "fill-success/35" : "fill-destructive/35"} />;
          })}

          {kind === "candles" && data.map((d, i) => (
            <g key={i} className={up(d) ? "stroke-success" : "stroke-destructive"} opacity={hover === null || active === i ? 1 : 0.55}>
              <line x1={x(i)} x2={x(i)} y1={y(d.h)} y2={y(d.l)} strokeWidth={1.25} />
              <rect x={x(i) - body / 2} y={y(Math.max(d.o, d.c))} width={body} height={Math.max(1.5, Math.abs(y(d.o) - y(d.c)))} rx={1.5} strokeWidth={1.25} className={up(d) ? "fill-card" : "fill-destructive"} />
            </g>
          ))}
          {kind === "bars" && data.map((d, i) => (
            <rect key={i} x={x(i) - Math.min(28, step * 0.6) / 2} y={y(d.c)} width={Math.min(28, step * 0.6)} height={Math.max(0, y(low) - y(d.c))} rx={4} className={active === i && hover !== null ? "fill-brand-sky" : "fill-primary"} />
          ))}
          {(kind === "area" || kind === "line") && data.length > 0 && (
            <>
              {kind === "area" && <path d={`${line}L${x(data.length - 1)},${y(low)}L${x(0)},${y(low)}Z`} fill={`url(#${id})`} />}
              <path d={line} fill="none" strokeWidth={2} strokeLinejoin="round" strokeLinecap="round" className="stroke-primary" />
              <circle cx={x(data.length - 1)} cy={y(last!.c)} r={6} className="animate-ping fill-primary/40 [transform-box:fill-box] [transform-origin:center] motion-reduce:hidden" />
              <circle cx={x(data.length - 1)} cy={y(last!.c)} r={3.5} className="fill-primary stroke-card" strokeWidth={1.5} />
            </>
          )}
          {average && data.length >= AVERAGE && <path d={path(means)} fill="none" strokeWidth={1.5} strokeLinejoin="round" className="stroke-warning" />}

          {last && (
            <>
              <line x1={0} x2={plot} y1={y(last.c)} y2={y(last.c)} strokeDasharray="4 4" className={kind !== "candles" ? "stroke-primary" : up(last) ? "stroke-success" : "stroke-destructive"} />
              {tag(last.c, kind !== "candles" ? "fill-primary" : up(last) ? "fill-success" : "fill-destructive")}
            </>
          )}

          {hover !== null && shown && (
            <g pointerEvents="none">
              <line x1={x(active)} x2={x(active)} y1={0} y2={height - axis} strokeDasharray="3 3" className="stroke-muted-foreground" />
              <line x1={0} x2={plot} y1={y(shown.c)} y2={y(shown.c)} strokeDasharray="3 3" className="stroke-muted-foreground" />
              <circle cx={x(active)} cy={y(shown.c)} r={4} className="fill-foreground stroke-card" strokeWidth={2} />
              {tag(shown.c, "fill-foreground")}
              <rect x={Math.max(0, Math.min(plot - 70, x(active) - 35))} y={height - axis + 1} width={70} height={18} rx={5} className="fill-foreground" />
              <text x={Math.max(35, Math.min(plot - 35, x(active)))} y={height - axis + 13.5} textAnchor="middle" className="fill-background font-mono text-[10px] font-bold">{shown.label}</text>
            </g>
          )}
          {!data.length && <text x={plot / 2} y={height / 2} textAnchor="middle" className="fill-muted-foreground text-xs">{t("No data yet.")}</text>}
        </svg>
      </div>
    </figure>
  );
}
