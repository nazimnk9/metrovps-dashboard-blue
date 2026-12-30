import { cn } from "cn";
import type { Region } from "@/lib/types";

/** A five-pointed star of radius 1.25, centred on 0,0. */
const STAR = "M0-1.25 .281-.386H1.189L.454.147 .735 1.011 0 .478-.735 1.011-.454.147-1.189-.386H-.281Z";
const STARS = [[12.6, 3.4], [15.7, 5.65], [14.5, 9.3], [10.7, 9.3], [9.5, 5.65]];

/** The region's national flag, both drawn on a 30×20 field. */
export function Flag({ region, className }: { region: Region; className?: string }) {
  return (
    <svg viewBox="0 0 30 20" preserveAspectRatio="xMidYMid slice" className={cn("h-4 w-6 shrink-0 rounded-[3px] ring-1 ring-foreground/15", className)} role="img" aria-label={region}>
      {region === "Bangladesh" ? (
        <><rect width="30" height="20" fill="#006a4e" /><circle cx="13.5" cy="10" r="6" fill="#f42a41" /></>
      ) : (
        <>
          <rect width="30" height="10" fill="#ef3340" />
          <rect y="10" width="30" height="10" fill="#fff" />
          {/* Crescent: a white disc with a red one cut into it. */}
          <circle cx="7.2" cy="5" r="3.9" fill="#fff" />
          <circle cx="9" cy="5" r="3.9" fill="#ef3340" />
          {STARS.map(([x, y]) => <path key={`${x}-${y}`} d={STAR} fill="#fff" transform={`translate(${x} ${(y! - 1.35).toFixed(2)}) scale(.8)`} />)}
        </>
      )}
    </svg>
  );
}
