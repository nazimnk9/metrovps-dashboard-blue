"use client";
import { startTransition, useActionState, useState, useSyncExternalStore } from "react";
import { ArrowDown, ArrowUp, ArrowUpDown, Columns3, Download, LayoutGrid, Maximize2, Rows3, Search, X } from "lucide-react";
import { cn } from "cn";
import { useT } from "@/components/i18n";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { DropdownMenu, DropdownMenuCheckboxItem, DropdownMenuContent, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { csv } from "@/lib/csv";
import type { FormState } from "@/lib/types";
import { DetailList } from "./detail-list";
import { EmptyState } from "./empty-state";
import { FormSelect } from "./form-select";
import { Pagination } from "./pagination";
import { toast } from "./toaster";

export interface Row { key: string; cells: React.ReactNode[]; sort: (string | number)[]; search: string; tag?: string; details?: [string, React.ReactNode][] }
export interface Bulk { action: (state: FormState, form: FormData) => Promise<FormState>; options: { value: string; label: string }[] }
type View = "list" | "cards";

const noSubscribe = () => () => {};
const isControl = (name: string) => name === "Actions" || name === "Open";

/**
 * Search, status chips, sorting, a list or card layout, column visibility, CSV of the
 * filtered view, optional bulk actions and paging. Clicking a record opens all about it.
 */
export function DataTable({ columns, rows, empty = "Nothing to show yet", name = "export", bulk, view: preferred = "list" }: {
  columns: string[]; rows: Row[]; empty?: string; name?: string; bulk?: Bulk; view?: View;
}) {
  const t = useT();
  const [query, setQuery] = useState("");
  const [tag, setTag] = useState("");
  const [size, setSize] = useState(10);
  const [page, setPage] = useState(0);
  const [chosen, setView] = useState<View | null>(null);
  const [hidden, setHidden] = useState<string[]>([]);
  const [picked, setPicked] = useState<string[]>([]);
  const [openKey, setOpenKey] = useState("");
  const [order, setOrder] = useState<{ column: number; dir: 1 | -1 } | null>(null);
  const [, run, pending] = useActionState(async (previous: FormState, data: FormData) => {
    const result = await bulk!.action(previous, data);
    toast(result.message ?? "Done.");
    if (result.ok) setPicked([]);
    return result;
  }, {});

  // The remembered layout, or cards on a phone. The server snapshot keeps hydration in step.
  const remembered = useSyncExternalStore(noSubscribe, () => {
    const saved = localStorage.getItem(`view:${name}`);
    if (saved === "list" || saved === "cards") return saved;
    return matchMedia("(max-width: 639px)").matches ? "cards" : preferred;
  }, () => preferred);
  const view: View = chosen ?? remembered;
  const changeView = (next: View) => { setView(next); localStorage.setItem(`view:${name}`, next); };

  const opened = rows.find((r) => r.key === openKey);
  const tags = [...new Set(rows.flatMap((r) => (r.tag ? [r.tag] : [])))];
  const found = rows.filter((r) => (!tag || r.tag === tag) && r.search.toLowerCase().includes(query.toLowerCase()));
  if (order) {
    found.sort((a, b) => {
      const x = a.sort[order.column] ?? "", y = b.sort[order.column] ?? "";
      return order.dir * (typeof x === "number" && typeof y === "number" ? x - y : String(x).localeCompare(String(y)));
    });
  }
  const pages = Math.max(1, Math.ceil(found.length / size));
  const current = Math.min(page, pages - 1);
  const shown = found.slice(current * size, (current + 1) * size);
  const allPicked = shown.length > 0 && shown.every((r) => picked.includes(r.key));
  const somePicked = shown.some((r) => picked.includes(r.key));
  const visible = columns.map((c, i) => [c, i] as const).filter(([c]) => !hidden.includes(c));
  const sortable = columns.map((c, i) => [c, i] as const).filter(([c]) => !isControl(c));

  /** A click on the record itself, not on a control inside it (or a portal it opened), shows it. */
  function openRow(e: React.SyntheticEvent<HTMLElement>, key: string) {
    const target = e.target as HTMLElement;
    if (!e.currentTarget.contains(target) || target.closest("a,button,input,label,select,textarea") || window.getSelection()?.toString()) return;
    setOpenKey(key);
  }
  const toggle = (key: string) => setPicked(picked.includes(key) ? picked.filter((k) => k !== key) : [...picked, key]);
  const toggleAll = () => setPicked(allPicked ? picked.filter((k) => !shown.some((r) => r.key === k)) : [...new Set([...picked, ...shown.map((r) => r.key)])]);
  function download() {
    const url = URL.createObjectURL(new Blob([csv([columns, ...found.map((r) => columns.map((_, i) => r.sort[i]))])], { type: "text/csv;charset=utf-8" }));
    Object.assign(document.createElement("a"), { href: url, download: `${name}.csv` }).click();
    URL.revokeObjectURL(url);
  }
  const recordProps = (r: Row) => ({
    tabIndex: 0, "aria-label": `${t("View details")}: ${r.sort[0]}`,
    onClick: (e: React.MouseEvent<HTMLElement>) => openRow(e, r.key),
    onKeyDown: (e: React.KeyboardEvent<HTMLElement>) => { if (e.key === "Enter" && e.target === e.currentTarget) openRow(e, r.key); },
  });
  const checkbox = (r: Row) => <Checkbox aria-label={`${t("Select")} ${r.sort[0]}`} checked={picked.includes(r.key)} onCheckedChange={() => toggle(r.key)} />;

  return (
    <div className="flex min-w-0 flex-col gap-4">
      <div className="flex flex-wrap items-center gap-2">
        <label className="flex h-10 w-full items-center gap-2 rounded-full border border-input bg-background/60 px-4 transition-all focus-within:border-primary focus-within:bg-card sm:w-64 sm:focus-within:w-80">
          <Search aria-hidden className="size-4 shrink-0 text-muted-foreground" />
          <input value={query} onChange={(e) => { setQuery(e.target.value); setPage(0); }} placeholder={t("Search…")} aria-label={t("Search table")} className="min-w-0 flex-1 bg-transparent text-sm outline-none" />
          {query && <button type="button" onClick={() => { setQuery(""); setPage(0); }} aria-label={t("Reset")} className="text-muted-foreground hover:text-foreground"><X className="size-4" /></button>}
        </label>
        <div className="ml-auto flex flex-wrap items-center gap-2">
          {view === "cards" && (
            <>
              <FormSelect size="sm" className="w-40" label={t("Sort by")} value={order ? String(order.column) : ""} onChange={(v) => setOrder(v === "" ? null : { column: Number(v), dir: order?.dir ?? 1 })}
                options={[{ value: "", label: "Default order" }, ...sortable.map(([c, i]) => ({ value: String(i), label: c }))]} />
              {order && <Button variant="outline" size="icon" className="size-8" onClick={() => setOrder({ ...order, dir: order.dir === 1 ? -1 : 1 })} aria-label={t("Reverse order")}>{order.dir === 1 ? <ArrowUp /> : <ArrowDown />}</Button>}
              {bulk && shown.length > 0 && <Button variant="outline" size="sm" onClick={toggleAll}>{t(allPicked ? "Clear selection" : "Select all")}</Button>}
            </>
          )}
          <div role="group" aria-label={t("Layout")} className="flex rounded-full border bg-background/60 p-0.5">
            {([["list", Rows3, "List view"], ["cards", LayoutGrid, "Card view"]] as const).map(([id, Icon, label]) => (
              <button key={id} type="button" aria-pressed={view === id} aria-label={t(label)} title={t(label)} onClick={() => changeView(id)}
                className={cn("grid h-7 w-9 place-items-center rounded-full text-muted-foreground transition-all", view === id && "bg-primary text-primary-foreground")}>
                <Icon className="size-4" />
              </button>
            ))}
          </div>
          <DropdownMenu>
            <DropdownMenuTrigger asChild><Button variant="outline" size="icon" className="size-8" aria-label={t("Columns")} title={t("Columns")}><Columns3 /></Button></DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="min-w-44">
              <DropdownMenuLabel>{t("Columns")}</DropdownMenuLabel>
              <DropdownMenuSeparator />
              {columns.map((c, i) => i > 0 && !isControl(c) && (
                <DropdownMenuCheckboxItem key={c} checked={!hidden.includes(c)} onSelect={(e) => e.preventDefault()} onCheckedChange={(on) => setHidden(on ? hidden.filter((h) => h !== c) : [...hidden, c])}>{t(c)}</DropdownMenuCheckboxItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>
          <Button variant="outline" size="sm" onClick={download} title={t("Download this view as CSV")}><Download />{t("Export")}</Button>
        </div>
      </div>

      {tags.length > 1 && (
        <div role="group" aria-label={t("Filter")} className="flex gap-2 overflow-x-auto pb-1">
          {["", ...tags].map((value) => (
            <button key={value || "all"} type="button" aria-pressed={tag === value} onClick={() => { setTag(value); setPage(0); }}
              className={cn("flex shrink-0 items-center gap-2 rounded-full border py-1 pr-1.5 pl-3 text-xs font-bold capitalize transition-all hover:border-primary/60", tag === value && "border-primary bg-primary text-primary-foreground")}>
              {t(value || "All")}
              <span className={cn("grid min-w-5 place-items-center rounded-full bg-muted px-1 py-0.5 font-mono text-[10px] text-foreground", tag === value && "bg-card")}>{value ? rows.filter((r) => r.tag === value).length : rows.length}</span>
            </button>
          ))}
        </div>
      )}

      {!shown.length ? (
        <EmptyState>{t(rows.length ? "No rows match your filter." : empty)}</EmptyState>
      ) : view === "list" ? (
        <div className="relative overflow-x-auto">
          <table className="w-full border-separate border-spacing-y-2 text-sm">
            <thead>
              <tr>
                {bulk && <th className="w-10 pl-4 text-left"><Checkbox aria-label={t("Select all rows on this page")} checked={allPicked ? true : somePicked ? "indeterminate" : false} onCheckedChange={toggleAll} /></th>}
                {visible.map(([c, i]) => {
                  const sorted = order?.column === i ? order.dir : 0;
                  const Arrow = sorted === 1 ? ArrowUp : sorted === -1 ? ArrowDown : ArrowUpDown;
                  return (
                    <th key={c} className="eyebrow px-3 pb-1 text-left whitespace-nowrap" aria-sort={sorted === 1 ? "ascending" : sorted === -1 ? "descending" : "none"}>
                      {isControl(c) ? t(c) : (
                        <button type="button" onClick={() => setOrder({ column: i, dir: sorted === 1 ? -1 : 1 })} className={cn("inline-flex items-center gap-1 uppercase hover:text-foreground", sorted && "text-primary")}>
                          {t(c)}<Arrow className={cn("size-3", !sorted && "opacity-40")} />
                        </button>
                      )}
                    </th>
                  );
                })}
                <th className="w-10"><span className="sr-only">{t("View details")}</span></th>
              </tr>
            </thead>
            <tbody>
              {shown.map((r) => (
                <tr key={r.key} {...recordProps(r)} data-picked={picked.includes(r.key) || undefined}
                  className="group/row cursor-pointer outline-none [&>td]:border-y [&>td]:bg-background/60 [&>td]:transition-colors [&>td:first-child]:rounded-l-2xl [&>td:first-child]:border-l [&>td:last-child]:rounded-r-2xl [&>td:last-child]:border-r hover:[&>td]:border-primary/40 hover:[&>td]:bg-accent focus-visible:[&>td]:border-primary data-picked:[&>td]:border-primary data-picked:[&>td]:bg-accent">
                  {bulk && <td className="pl-4">{checkbox(r)}</td>}
                  {visible.map(([c, i]) => <td key={c} className="px-3 py-3 align-middle whitespace-nowrap first:pl-4">{r.cells[i]}</td>)}
                  <td className="pr-3 text-right"><Maximize2 aria-hidden className="ml-auto size-4 text-muted-foreground opacity-0 transition-opacity group-hover/row:opacity-100" /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <ul className="grid gap-3 [grid-template-columns:repeat(auto-fill,minmax(min(100%,19rem),1fr))]">
          {shown.map((r, n) => (
            <li key={r.key} {...recordProps(r)} style={{ animationDelay: `${n * 35}ms` }}
              className={cn("group/card relative flex animate-rise cursor-pointer flex-col overflow-hidden rounded-3xl border bg-background/60 transition-all outline-none hover:-translate-y-1 hover:border-primary/50 hover:shadow-lift focus-visible:border-primary", picked.includes(r.key) && "border-primary bg-accent")}>
              <span aria-hidden className="h-1.5 w-full bg-primary/25 transition-colors group-hover/card:bg-primary" />
              <div className="flex items-start gap-3 px-4 pt-3 pb-3">
                {bulk && <span className="pt-1">{checkbox(r)}</span>}
                <div className="min-w-0 flex-1 overflow-hidden text-[15px]">{r.cells[0]}</div>
              </div>
              <dl className="grid flex-1 grid-cols-2 content-start gap-x-3 gap-y-3 px-4 pb-4">
                {visible.filter(([c, i]) => i > 0 && !isControl(c)).map(([c, i]) => (
                  <div key={c} className="min-w-0">
                    <dt className="eyebrow mb-1 text-[10px]">{t(c)}</dt>
                    <dd className="min-w-0 overflow-hidden text-sm font-medium break-words">{r.cells[i]}</dd>
                  </div>
                ))}
              </dl>
              {visible.filter(([c]) => isControl(c)).map(([c, i]) => (
                <div key={c} className="flex flex-wrap items-start justify-end gap-2 border-t border-dashed px-4 py-3">{r.cells[i]}</div>
              ))}
            </li>
          ))}
        </ul>
      )}

      {found.length > 0 && (
        <Pagination page={current} pages={pages} total={found.length} size={size} onPage={setPage}
          leading={<FormSelect size="sm" className="w-20" label={t("Rows per page")} value={String(size)} options={["10", "25", "50"]} onChange={(v) => { setSize(Number(v)); setPage(0); }} />} />
      )}

      {bulk && picked.length > 0 && (
        <div role="toolbar" aria-label={t("Bulk actions")} className="fixed bottom-24 left-1/2 z-40 flex w-max max-w-[calc(100vw-2rem)] -translate-x-1/2 animate-in flex-wrap items-center justify-center gap-2 rounded-full bg-ink p-2 text-ink-foreground shadow-lift ring-1 ring-input fade-in slide-in-from-bottom-4 lg:bottom-6">
          <span className="grid size-8 place-items-center rounded-full bg-primary font-mono text-sm font-bold text-primary-foreground">{picked.length}</span>
          <span className="pr-2 text-sm font-semibold">{t("selected")}</span>
          {bulk.options.map((o) => (
            <Button key={o.value} size="sm" variant={o.value === "delete" ? "destructive" : "secondary"} disabled={pending}
              onClick={() => { const data = new FormData(); data.set("ids", picked.join(",")); data.set("action", o.value); startTransition(() => run(data)); }}>{t(o.label)}</Button>
          ))}
          <button type="button" onClick={() => setPicked([])} aria-label={t("Clear selection")} className="grid size-8 place-items-center rounded-full text-muted-foreground hover:bg-card"><X className="size-4" /></button>
        </div>
      )}

      <Sheet open={!!opened} onOpenChange={(on) => !on && setOpenKey("")}>
        <SheetContent className="gap-0 sm:max-w-lg" aria-describedby={undefined}>
          {opened && (
            <>
              <SheetHeader className="border-b bg-accent px-6 py-5">
                <p className="eyebrow">{t("Details")}</p>
                <SheetTitle className="pr-8 font-display text-xl break-all">{String(opened.sort[0])}</SheetTitle>
              </SheetHeader>
              <div className="min-h-0 flex-1 overflow-y-auto p-6">
                <DetailList items={[
                  ...columns.flatMap((c, i) => (isControl(c) ? [] : [[c, opened.cells[i]] as const])),
                  ...(opened.details ?? []).filter(([label]) => !columns.includes(label)),
                ]} />
                {columns.map((c, i) => isControl(c) && <div key={c} className="perforation mt-4 flex flex-wrap items-start gap-2 pt-5 before:hidden after:hidden">{opened.cells[i]}</div>)}
              </div>
            </>
          )}
        </SheetContent>
      </Sheet>
    </div>
  );
}
