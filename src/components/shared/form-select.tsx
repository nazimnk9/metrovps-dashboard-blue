"use client";
import { useState } from "react";
import { cn } from "cn";
import { useT } from "@/components/i18n";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

export interface Option { value: string; label: string }

/** Radix forbids an empty item value, but "None" options are submitted as an empty string. */
const EMPTY = "__empty__";

/** shadcn Select that submits through a hidden input and accepts plain string options. */
export function FormSelect({ name, value, defaultValue, onChange, options, label, labelledBy, className, size }: {
  name?: string; value?: string; defaultValue?: string; onChange?: (value: string) => void;
  options: (string | Option)[]; label?: string; labelledBy?: string; className?: string; size?: "sm" | "default";
}) {
  const t = useT();
  const list: Option[] = options.map((o) => (typeof o === "string" ? { value: o, label: o } : o));
  const [own, setOwn] = useState(defaultValue ?? list[0]?.value ?? "");
  const current = value ?? own;
  return (
    <>
      {name && <input type="hidden" name={name} value={current} />}
      <Select value={current || EMPTY} onValueChange={(v) => { const next = v === EMPTY ? "" : v; setOwn(next); onChange?.(next); }}>
        <SelectTrigger size={size} aria-label={label} aria-labelledby={labelledBy} className={cn("w-full", className)}><SelectValue /></SelectTrigger>
        <SelectContent position="popper">
          {list.map((o) => <SelectItem key={o.value} value={o.value || EMPTY}>{t(o.label)}</SelectItem>)}
        </SelectContent>
      </Select>
    </>
  );
}
