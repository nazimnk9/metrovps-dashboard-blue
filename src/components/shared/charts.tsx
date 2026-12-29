"use client";
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";

export interface Point { label: string; value: number; tip?: string }

const short = (n: number) => (n >= 1000 ? `${+(n / 1000).toFixed(1)}k` : `${n}`);

/** One series of columns in the brand blue, with the value read out on hover. */
export function ColumnChart({ data, title, max, suffix = "", height = 180 }: { data: Point[]; title: string; max?: number; suffix?: string; height?: number }) {
  return (
    <figure role="img" aria-label={`${title}: ${data.map((d) => `${d.tip ?? d.label} ${d.value}${suffix}`).join(", ")}`} className="w-full min-w-0">
      <ResponsiveContainer width="100%" height={height} initialDimension={{ width: 600, height }}>
        <BarChart data={data} margin={{ top: 4, right: 4, left: -12, bottom: 0 }}>
          <CartesianGrid vertical={false} stroke="var(--border)" strokeDasharray="3 3" />
          <XAxis dataKey="label" tickLine={false} axisLine={false} minTickGap={16} tick={{ fill: "var(--muted-foreground)", fontSize: 11 }} />
          <YAxis domain={[0, max ?? "auto"]} tickLine={false} axisLine={false} tickFormatter={short} tick={{ fill: "var(--muted-foreground)", fontSize: 11 }} width={48} />
          <Tooltip
            cursor={{ fill: "var(--muted)" }}
            content={({ active, payload }) => {
              const point = payload?.[0]?.payload as Point | undefined;
              return active && point ? (
                <div className="rounded-md border bg-popover px-2.5 py-1.5 text-xs text-popover-foreground shadow-md">
                  <span className="text-muted-foreground">{point.tip ?? point.label} · </span>
                  <b className="tabular-nums">{title === "৳" ? "৳" : ""}{point.value.toLocaleString("en-US")}{suffix}</b>
                </div>
              ) : null;
            }}
          />
          <Bar dataKey="value" fill="var(--chart-1)" radius={[4, 4, 0, 0]} maxBarSize={40} isAnimationActive={false} />
        </BarChart>
      </ResponsiveContainer>
    </figure>
  );
}
