"use client";
import { startTransition, useActionState, useState } from "react";
import { ArrowDown, ArrowUp, ArrowUpDown, ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight, CirclePlus, Download, Search, Settings2, X } from "lucide-react";
import { cn } from "cn";
import { useT } from "@/components/i18n";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { DropdownMenu, DropdownMenuCheckboxItem, DropdownMenuContent, DropdownMenuLabel, DropdownMenuRadioGroup, DropdownMenuRadioItem, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { csv } from "@/lib/csv";
import type { FormState } from "@/lib/types";
import { DetailList } from "./detail-list";
import { FormSelect } from "./form-select";
import { toast } from "./toaster";

export interface Row { key: string; cells: React.ReactNode[]; sort: (string | number)[]; search: string; tag?: string; details?: [string, React.ReactNode][] }
export interface Bulk { action: (state: FormState, form: FormData) => Promise<FormState>; options: { value: string; label: string }[] }

const isControl = (name: string) => name === "Actions" || name === "Open";

/**
 * Search, status filter, sorting, column visibility, density, CSV of the filtered view,
 * optional bulk actions and paging. Clicking a row opens everything about that record.
 */
export function DataTable({ columns, rows, empty = "Nothing to show yet", name = "export", bulk }: { columns: string[]; rows: Row[]; empty?: string; name?: string; bulk?: Bulk }) {
  const t = useT();
  const [query, setQuery] = useState("");
  const [tag, setTag] = useState("");
  const [size, setSize] = useState(10);
  const [page, setPage] = useState(0);
  const [dense, setDense] = useState(false);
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

  /** A click on the row itself, not on a control inside it (or a portal it opened), shows the record. */
  function openRow(e: React.SyntheticEvent<HTMLElement>, key: string) {
    const target = e.target as HTMLElement;
    if (!e.currentTarget.contains(target) || target.closest("a,button,input,label,select,textarea") || window.getSelection()?.toString()) return;
    setOpenKey(key);
  }
  function download() {
    const url = URL.createObjectURL(new Blob([csv([columns, ...found.map((r) => columns.map((_, i) => r.sort[i]))])], { type: "text/csv;charset=utf-8" }));
    Object.assign(document.createElement("a"), { href: url, download: `${name}.csv` }).click();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="flex min-w-0 flex-col gap-4">
      <div className="flex flex-wrap items-center gap-2">
        <div className="relative w-full sm:w-64">
          <Search aria-hidden className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input value={query} onChange={(e) => { setQuery(e.target.value); setPage(0); }} placeholder={t("Search…")} aria-label={t("Search table")} className="h-8 pl-8" />
        </div>
        {tags.length > 1 && (
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline" size="sm" className="border-dashed">
                <CirclePlus />{t("Filter")}
                {tag && <Badge variant="secondary" className="ml-1 capitalize">{t(tag)}</Badge>}
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="start" className="min-w-48">
              <DropdownMenuRadioGroup value={tag || "all"} onValueChange={(v) => { setTag(v === "all" ? "" : v); setPage(0); }}>
                {["all", ...tags].map((value) => (
                  <DropdownMenuRadioItem key={value} value={value} className="capitalize">
                    {t(value === "all" ? "All" : value)}
                    <span className="ml-auto pl-4 text-xs text-muted-foreground tabular-nums">{value === "all" ? rows.length : rows.filter((r) => r.tag === value).length}</span>
                  </DropdownMenuRadioItem>
                ))}
              </DropdownMenuRadioGroup>
            </DropdownMenuContent>
          </DropdownMenu>
        )}
        {(tag || query) && <Button variant="ghost" size="sm" onClick={() => { setTag(""); setQuery(""); setPage(0); }}>{t("Reset")}<X /></Button>}
        <div className="ml-auto flex gap-2">
          <DropdownMenu>
            <DropdownMenuTrigger asChild><Button variant="outline" size="sm"><Settings2 />{t("View")}</Button></DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="min-w-44">
              <DropdownMenuLabel>{t("Columns")}</DropdownMenuLabel>
              {columns.map((c, i) => i > 0 && !isControl(c) && (
                <DropdownMenuCheckboxItem key={c} checked={!hidden.includes(c)} onSelect={(e) => e.preventDefault()} onCheckedChange={(on) => setHidden(on ? hidden.filter((h) => h !== c) : [...hidden, c])}>{t(c)}</DropdownMenuCheckboxItem>
              ))}
              <DropdownMenuSeparator />
              <DropdownMenuCheckboxItem checked={dense} onCheckedChange={setDense}>{t("Compact rows")}</DropdownMenuCheckboxItem>
            </DropdownMenuContent>
          </DropdownMenu>
          <Button variant="outline" size="sm" onClick={download} title={t("Download this view as CSV")}><Download />{t("Export")}</Button>
        </div>
      </div>

      <div className="overflow-hidden rounded-md border">
        <Table>
          <TableHeader className="bg-muted/60">
            <TableRow>
              {bulk && (
                <TableHead className="w-10 pl-3">
                  <Checkbox aria-label={t("Select all rows on this page")} checked={allPicked ? true : somePicked ? "indeterminate" : false}
                    onCheckedChange={() => setPicked(allPicked ? picked.filter((k) => !shown.some((r) => r.key === k)) : [...new Set([...picked, ...shown.map((r) => r.key)])])} />
                </TableHead>
              )}
              {visible.map(([c, i]) => {
                const sorted = order?.column === i ? order.dir : 0;
                const Arrow = sorted === 1 ? ArrowUp : sorted === -1 ? ArrowDown : ArrowUpDown;
                return (
                  <TableHead key={c} className="px-3" aria-sort={sorted === 1 ? "ascending" : sorted === -1 ? "descending" : "none"}>
                    {isControl(c) ? t(c) : (
                      <Button variant="ghost" size="sm" className="-ml-3 h-8" onClick={() => setOrder({ column: i, dir: sorted === 1 ? -1 : 1 })}>
                        {t(c)}<Arrow className={cn("size-3.5", !sorted && "text-muted-foreground/50")} />
                      </Button>
                    )}
                  </TableHead>
                );
              })}
            </TableRow>
          </TableHeader>
          <TableBody>
            {shown.map((r) => (
              <TableRow key={r.key} tabIndex={0} aria-label={`${t("View details")}: ${r.sort[0]}`} data-state={picked.includes(r.key) ? "selected" : undefined}
                onClick={(e) => openRow(e, r.key)} onKeyDown={(e) => { if (e.key === "Enter" && e.target === e.currentTarget) openRow(e, r.key); }} className="cursor-pointer">
                {bulk && (
                  <TableCell className="pl-3">
                    <Checkbox aria-label={`${t("Select")} ${r.sort[0]}`} checked={picked.includes(r.key)} onCheckedChange={() => setPicked(picked.includes(r.key) ? picked.filter((k) => k !== r.key) : [...picked, r.key])} />
                  </TableCell>
                )}
                {visible.map(([c, i]) => <TableCell key={c} className={cn("px-3", dense ? "py-1" : "py-3")}>{r.cells[i]}</TableCell>)}
              </TableRow>
            ))}
            {!shown.length && (
              <TableRow>
                <TableCell colSpan={visible.length + (bulk ? 1 : 0)} className="h-24 text-center text-muted-foreground">{t(rows.length ? "No rows match your filter." : empty)}</TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 text-sm">
        <div className="flex items-center gap-2">
          <FormSelect size="sm" className="w-20" label={t("Rows per page")} value={String(size)} options={["10", "25", "50"]} onChange={(v) => { setSize(Number(v)); setPage(0); }} />
          <span className="text-muted-foreground max-sm:hidden">{t("Rows per page")}</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="mr-2 text-muted-foreground tabular-nums">{found.length ? current * size + 1 : 0}–{current * size + shown.length} {t("of")} {found.length}</span>
          <Button variant="outline" size="icon" className="size-8 max-sm:hidden" disabled={!current} onClick={() => setPage(0)} aria-label={t("First page")}><ChevronsLeft /></Button>
          <Button variant="outline" size="icon" className="size-8" disabled={!current} onClick={() => setPage(current - 1)} aria-label={t("Previous page")}><ChevronLeft /></Button>
          <Button variant="outline" size="icon" className="size-8" disabled={current >= pages - 1} onClick={() => setPage(current + 1)} aria-label={t("Next page")}><ChevronRight /></Button>
          <Button variant="outline" size="icon" className="size-8 max-sm:hidden" disabled={current >= pages - 1} onClick={() => setPage(pages - 1)} aria-label={t("Last page")}><ChevronsRight /></Button>
        </div>
      </div>

      {bulk && picked.length > 0 && (
        <div role="toolbar" aria-label={t("Bulk actions")} className="fixed bottom-6 left-1/2 z-40 flex w-max max-w-[calc(100vw-2rem)] -translate-x-1/2 flex-wrap items-center gap-2 rounded-xl border bg-popover/95 p-2 shadow-xl backdrop-blur">
          <Button variant="outline" size="icon" className="size-7 rounded-full" onClick={() => setPicked([])} aria-label={t("Clear selection")}><X /></Button>
          <span className="px-1 text-sm font-medium"><Badge className="mr-1">{picked.length}</Badge>{t("selected")}</span>
          {bulk.options.map((o) => (
            <Button key={o.value} size="sm" variant={o.value === "delete" ? "destructive" : "outline"} disabled={pending}
              onClick={() => { const data = new FormData(); data.set("ids", picked.join(",")); data.set("action", o.value); startTransition(() => run(data)); }}>{t(o.label)}</Button>
          ))}
        </div>
      )}

      <Sheet open={!!opened} onOpenChange={(on) => !on && setOpenKey("")}>
        <SheetContent className="w-full gap-0 sm:max-w-lg" aria-describedby={undefined}>
          {opened && (
            <>
              <SheetHeader className="border-b">
                <p className="text-xs text-muted-foreground">{t("Details")}</p>
                <SheetTitle className="pr-8 break-all">{String(opened.sort[0])}</SheetTitle>
              </SheetHeader>
              <div className="min-h-0 flex-1 overflow-y-auto p-4">
                <DetailList items={[
                  ...columns.flatMap((c, i) => (isControl(c) ? [] : [[c, opened.cells[i]] as const])),
                  ...(opened.details ?? []).filter(([label]) => !columns.includes(label)),
                ]} />
                {columns.map((c, i) => isControl(c) && <div key={c} className="flex flex-wrap items-start gap-2 border-t pt-4">{opened.cells[i]}</div>)}
              </div>
            </>
          )}
        </SheetContent>
      </Sheet>
    </div>
  );
}
