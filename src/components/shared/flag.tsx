import { cn } from "cn";
import type { Region } from "@/lib/types";

/** Region code badge in the logo colours. */
export function Flag({ region, className }: { region: Region; className?: string }) {
  return (
    <svg viewBox="0 0 30 18" className={cn("h-4 w-6 shrink-0 rounded-[3px]", className)} role="img" aria-label={region}>
      <rect width="30" height="18" fill={region === "Bangladesh" ? "var(--brand)" : "var(--brand-sky)"} />
      <text x="15" y="12.5" textAnchor="middle" fontSize="10" fontWeight="800" fill={region === "Bangladesh" ? "#ffffff" : "#04214f"}>{region === "Bangladesh" ? "BD" : "SG"}</text>
    </svg>
  );
}
