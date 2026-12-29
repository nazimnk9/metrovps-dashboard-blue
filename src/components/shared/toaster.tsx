"use client";
import { useEffect, useState } from "react";
import { CircleCheck, X } from "lucide-react";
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
    <div key={item.id} role="status" className="fixed inset-x-4 bottom-4 z-[100] flex items-center gap-3 rounded-lg border bg-popover p-4 text-popover-foreground shadow-lg animate-in fade-in slide-in-from-bottom-4 sm:left-auto sm:w-90">
      <CircleCheck aria-hidden className="size-5 shrink-0 text-success" />
      <p className="flex-1 text-sm font-medium">{t(item.message)}</p>
      <button type="button" onClick={() => setItem(null)} aria-label={t("Dismiss")} className="text-muted-foreground hover:text-foreground"><X className="size-4" /></button>
    </div>
  );
}
