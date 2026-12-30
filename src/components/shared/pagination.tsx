"use client";
import { ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight } from "lucide-react";
import { cn } from "cn";
import { useT } from "@/components/i18n";

/** First, last, the current page and its neighbours; `null` marks a skipped stretch. */
function stops(page: number, pages: number): (number | null)[] {
  if (pages <= 5) return Array.from({ length: pages }, (_, i) => i);
  const from = Math.max(1, Math.min(page - 1, pages - 4));
  const to = Math.min(pages - 2, Math.max(page + 1, 3));
  const middle = Array.from({ length: to - from + 1 }, (_, i) => from + i);
  return [0, ...(from > 1 ? [null] : []), ...middle, ...(to < pages - 2 ? [null] : []), pages - 1];
}

/** Paging drawn as a short metro line: each page is a station, and the line fills up to where you are. */
export function Pagination({ page, pages, total, size, onPage, leading }: {
  page: number; pages: number; total: number; size: number; onPage: (page: number) => void; leading?: React.ReactNode;
}) {
  const t = useT();
  const arrow = "grid size-9 shrink-0 place-items-center rounded-full text-primary transition-all hover:bg-accent disabled:pointer-events-none disabled:text-muted-foreground/40";
  const jump = [
    [ChevronsLeft, "First page", 0, page === 0, "max-sm:hidden"], [ChevronLeft, "Previous page", page - 1, page === 0, ""],
    [ChevronRight, "Next page", page + 1, page >= pages - 1, ""], [ChevronsRight, "Last page", pages - 1, page >= pages - 1, "max-sm:hidden"],
  ] as const;
  const button = ([Icon, label, to, disabled, extra]: (typeof jump)[number]) => (
    <button key={label} type="button" disabled={disabled} onClick={() => onPage(to)} aria-label={t(label)} title={t(label)} className={cn(arrow, extra)}><Icon className="size-4" /></button>
  );
  return (
    <div className="flex flex-wrap items-center justify-between gap-3 border-t border-dashed pt-4 text-sm">
      <div className="flex items-center gap-3">
        {leading}
        <p className="text-muted-foreground tabular-nums">
          <b className="font-mono text-foreground">{total ? page * size + 1 : 0}–{Math.min(total, (page + 1) * size)}</b> {t("of")} <b className="font-mono text-foreground">{total}</b>
        </p>
      </div>
      <nav aria-label={t("Pages")} className="ml-auto flex items-center gap-1 rounded-full border bg-background/60 p-1 shadow-soft">
        {jump.slice(0, 2).map(button)}
        <ol className="flex items-center">
          {stops(page, pages).map((stop, i) => (
            <li key={stop ?? `gap${i}`} className="flex items-center">
              {i > 0 && <span aria-hidden className={cn("h-1 w-2 sm:w-4", stop !== null && stop <= page ? "bg-primary" : "bg-primary/20")} />}
              {stop === null ? (
                <span aria-hidden className="px-1 font-mono text-muted-foreground">…</span>
              ) : (
                <button type="button" onClick={() => onPage(stop)} aria-label={`${t("Page")} ${stop + 1}`} aria-current={stop === page ? "page" : undefined}
                  className={cn("grid h-8 min-w-8 place-items-center rounded-full border-2 px-1.5 font-mono text-xs font-bold transition-all",
                    stop === page ? "min-w-12 border-primary bg-primary text-primary-foreground ring-4 ring-primary/20" : stop < page ? "border-primary bg-card text-primary hover:bg-accent" : "border-primary/25 bg-card text-muted-foreground hover:border-primary hover:text-primary")}>
                  {stop + 1}
                </button>
              )}
            </li>
          ))}
        </ol>
        {jump.slice(2).map(button)}
      </nav>
    </div>
  );
}
