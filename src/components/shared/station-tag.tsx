"use client";
import { usePathname } from "next/navigation";
import { useT } from "@/components/i18n";
import { locate } from "@/config/lines";

/** The page's station code, e.g. "I01"; hovering names its line. */
export function StationTag() {
  const t = useT();
  const { station, group } = locate(usePathname());
  return <span title={`${t(group.title)} ${t("line")}`} className="shrink-0 rounded-md bg-primary px-1.5 py-0.5 font-mono text-[11px] font-bold text-primary-foreground">{station}</span>;
}
