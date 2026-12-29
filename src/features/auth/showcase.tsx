import { Activity, CheckCircle2, Globe2, Server, ShieldCheck, Zap } from "lucide-react";
import { T } from "@/components/i18n";

// Illustrative figures for the preview card, not live data.
const LOAD = [38, 52, 44, 61, 49, 72, 58, 66, 54, 78, 63, 70, 57, 82, 68, 74];
const METERS = [["CPU", "w-[48%]", "48%"], ["Memory", "w-[71%]", "71%"], ["Disk", "w-[41%]", "41%"]] as const;
const POINTS = [
  [Zap, "NVMe servers", "Ready in under a minute"],
  [Globe2, "Dhaka & Singapore", "Close to your users"],
  [ShieldCheck, "Secure by default", "Two-factor and firewalls"],
] as const;

const glass = "rounded-2xl border border-white/15 bg-white/10 backdrop-blur-md";

/** Brand panel beside the sign-in forms. Drawn in markup so it stays sharp and fits any screen. */
export function Showcase() {
  return (
    <aside className="sticky top-0 isolate flex h-svh flex-col justify-center overflow-hidden bg-linear-to-br from-[#071a45] via-[#0a48c2] to-[#0093ee] p-10 text-white max-lg:hidden xl:p-16">
      <div aria-hidden className="absolute inset-0 -z-10 bg-[linear-gradient(to_right,rgb(255_255_255/0.07)_1px,transparent_1px),linear-gradient(to_bottom,rgb(255_255_255/0.07)_1px,transparent_1px)] bg-size-[44px_44px] mask-[radial-gradient(ellipse_at_center,black_30%,transparent_80%)]" />
      <div aria-hidden className="absolute -top-32 -right-24 -z-10 size-96 rounded-full bg-[#00c2ff]/30 blur-3xl" />
      <div aria-hidden className="absolute -bottom-40 -left-24 -z-10 size-96 rounded-full bg-[#3b5bff]/30 blur-3xl" />

      <div className="mx-auto flex w-full max-w-xl flex-col gap-8 [@media(max-height:800px)]:gap-6">
        <div className="space-y-4">
          <p className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3 py-1 text-xs font-medium">
            <span className="size-1.5 rounded-full bg-emerald-300" /><T>All systems operational</T>
          </p>
          <h2 className="text-3xl font-bold tracking-tight text-balance xl:text-4xl"><T>Cloud infrastructure, under control.</T></h2>
          <p className="max-w-lg text-sm leading-relaxed text-white/80 xl:text-base"><T>Deploy VPS in Dhaka and Singapore and manage servers, domains, DNS and billing from one console.</T></p>
        </div>

        <div aria-hidden className={`${glass} space-y-5 p-5 shadow-2xl shadow-black/25`}>
          <div className="flex items-center gap-3">
            <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-white text-[#0a48c2]"><Server className="size-5" /></span>
            <span className="min-w-0 flex-1">
              <span className="block truncate text-sm font-semibold">web-01.example.com</span>
              <span className="block truncate text-xs text-white/70">Dhaka · Ubuntu 24.04 LTS</span>
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-400/20 px-2.5 py-1 text-xs font-medium text-emerald-200"><CheckCircle2 className="size-3.5" /><T>Running</T></span>
          </div>

          <div className="[@media(max-height:680px)]:hidden">
            <p className="mb-2 flex items-center gap-1.5 text-xs text-white/70"><Activity className="size-3.5" /><T>Load</T></p>
            <div className="flex h-20 items-end gap-1.5 [@media(max-height:800px)]:h-14">
              {LOAD.map((v, i) => <span key={i} style={{ height: `${v}%` }} className="flex-1 rounded-t-sm bg-linear-to-t from-white/25 to-white/80" />)}
            </div>
          </div>

          <div className="grid grid-cols-3 gap-4">
            {METERS.map(([label, width, value]) => (
              <div key={label} className="space-y-1.5">
                <p className="flex justify-between gap-2 text-xs"><span className="truncate text-white/70"><T>{label}</T></span><span className="font-semibold tabular-nums">{value}</span></p>
                <div className="h-1.5 overflow-hidden rounded-full bg-white/20"><div className={`${width} h-full rounded-full bg-white`} /></div>
              </div>
            ))}
          </div>
        </div>

        <ul className="grid gap-3 xl:grid-cols-3 max-xl:[@media(max-height:900px)]:hidden [@media(max-height:720px)]:hidden">
          {POINTS.map(([Icon, title, text]) => (
            <li key={title} className={`${glass} flex items-center gap-3 p-3 xl:flex-col xl:items-start xl:gap-2 xl:p-4`}>
              <Icon aria-hidden className="size-5 shrink-0 text-sky-200" />
              <span className="min-w-0">
                <span className="block text-sm font-semibold"><T>{title}</T></span>
                <span className="block text-xs text-white/70"><T>{text}</T></span>
              </span>
            </li>
          ))}
        </ul>
      </div>
    </aside>
  );
}
