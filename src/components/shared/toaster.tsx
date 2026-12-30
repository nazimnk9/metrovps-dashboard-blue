"use client";
import { useEffect, useState } from "react";
import { Check, X } from "lucide-react";
import { useT } from "@/components/i18n";

/** Success messages live outside the form, so they survive when the form itself goes away. */
export const toast = (message: string) => window.dispatchEvent(new CustomEvent("toast", { detail: message }));

export function Toaster() {
  const t = useT();
  const [item, setItem] = useState<{ id: number; message: string } | null>(null);
  useEffect(() => {
    const show = (e: Event) => setItem({ id: Date.now(), message: (e as CustomEvent<string>).detail });
    window.addEventListener("toast", show);
    return () => window.removeEventListener("toast", show);
  }, []);
  useEffect(() => {
    if (!item) return;
    const timer = setTimeout(() => setItem(null), 4000);
    return () => clearTimeout(timer);
  }, [item]);

  if (!item) return null;
  return (
    <div key={item.id} role="status" className="fixed top-3 left-1/2 z-[100] w-max max-w-[calc(100vw-1.5rem)] -translate-x-1/2 animate-in overflow-hidden rounded-3xl bg-ink text-ink-foreground shadow-lift border border-input fade-in slide-in-from-top-6">
      <div className="flex items-center gap-3 py-2.5 pr-3 pl-2.5">
        <span className="grid size-8 shrink-0 place-items-center rounded-full bg-primary text-primary-foreground"><Check aria-hidden className="size-4" strokeWidth={3} /></span>
        <p className="text-sm font-semibold">{t(item.message)}</p>
        <button type="button" onClick={() => setItem(null)} aria-label={t("Dismiss")} className="rounded-full p-1 text-muted-foreground hover:bg-card hover:text-foreground"><X className="size-4" /></button>
      </div>
      <span aria-hidden className="block h-0.5 origin-left animate-drain bg-primary" />
    </div>
  );
}
