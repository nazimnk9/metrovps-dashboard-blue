import { Globe2, ShieldCheck, Zap } from "lucide-react";
import { T, Title } from "@/components/i18n";

const POINTS = [
  [Zap, "NVMe servers", "Ready in under a minute"],
  [Globe2, "Dhaka & Singapore", "Close to your users"],
  [ShieldCheck, "Secure by default", "Two-factor and firewalls"],
] as const;

// An illustrative network map, not live data. Each line is one thing the console does.
const ROUTES = [
  ["var(--brand)", "M20 90H170L250 170H420L480 230H600", "Compute", 30, 76],
  ["var(--brand-sky)", "M20 250H110L190 170H250L330 90H480L560 170H600", "Domains", 30, 236],
  ["color-mix(in oklab, var(--brand) 55%, var(--brand-sky))", "M80 330V300L140 240H330L420 330V390", "Billing", 90, 352],
  ["color-mix(in oklab, var(--brand-sky) 55%, var(--card))", "M520 20V100L440 180V300L380 360H220", "Security", 440, 34],
] as const;
const STOPS = [[170, 90], [250, 170], [420, 170], [480, 230], [190, 170], [330, 90], [480, 90], [140, 240], [330, 240], [440, 180], [440, 300], [380, 360]] as const;

/** Brand panel beside the sign-in forms. Drawn in markup so it stays sharp and fits any screen. */
export function Showcase() {
  return (
    <aside className="sticky top-0 flex h-svh flex-col justify-between gap-6 overflow-hidden bg-ink p-10 text-ink-foreground max-lg:hidden xl:p-14">
      <div className="space-y-3">
        <p className="inline-flex items-center gap-2 rounded-full border border-input bg-card px-3 py-1 text-xs font-bold">
          <span className="size-2 animate-pulse rounded-full bg-primary" /><T>All systems operational</T>
        </p>
        <h2 className="max-w-xl text-4xl font-bold tracking-tight text-balance xl:text-5xl"><Title>Cloud infrastructure, under control.</Title></h2>
        <p className="max-w-lg text-sm leading-relaxed text-muted-foreground"><T>Deploy VPS in Dhaka and Singapore and manage servers, domains, DNS and billing from one console.</T></p>
      </div>

      <svg aria-hidden viewBox="0 0 620 400" className="min-h-0 w-full flex-1">
        {ROUTES.map(([color, d, name, x, y]) => (
          <g key={name}>
            <path d={d} fill="none" stroke={color} strokeWidth="9" strokeLinecap="round" strokeLinejoin="round" opacity="0.85" />
            <path d={d} fill="none" stroke="var(--card)" strokeWidth="3" strokeLinecap="round" strokeDasharray="4 36" className="animate-flow" />
            <text x={x} y={y} fill="var(--ink-foreground)" fontSize="15" fontWeight="700" letterSpacing="2">{name.toUpperCase()}</text>
          </g>
        ))}
        {STOPS.map(([x, y]) => <circle key={`${x}-${y}`} cx={x} cy={y} r="8" fill="var(--card)" stroke="var(--brand)" strokeWidth="4" />)}
        <circle cx="250" cy="170" r="16" fill="none" stroke="var(--brand)" strokeWidth="2" opacity="0.5" className="animate-ping [transform-box:fill-box] [transform-origin:center]" />
      </svg>

      <ul className="grid grid-cols-3 gap-px overflow-hidden rounded-3xl bg-input [@media(max-height:720px)]:hidden">
        {POINTS.map(([Icon, title, text]) => (
          <li key={title} className="bg-card p-4">
            <Icon aria-hidden className="mb-2 size-5 text-primary" />
            <span className="block text-sm font-bold"><T>{title}</T></span>
            <span className="block text-xs text-muted-foreground"><T>{text}</T></span>
          </li>
        ))}
      </ul>
    </aside>
  );
}
