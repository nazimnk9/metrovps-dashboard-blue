"use client";
import { createContext, useContext, useState } from "react";
import { useT } from "@/components/i18n";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";

const CloseContext = createContext<() => void>(() => {});
/** Lets a form close the sheet it sits in after a successful save. */
export const useCloseSheet = () => useContext(CloseContext);

export const VARIANTS = { primary: "default", ghost: "outline", danger: "destructive" } as const;
export type Variant = keyof typeof VARIANTS;

/** Button that opens a side sheet. It closes itself after a successful save unless `keepOpen`. */
export function FormSheet({ label, title, description, variant = "primary", icon, keepOpen, small, children }: {
  label: string; title?: string; description?: string; variant?: Variant; icon?: React.ReactNode; keepOpen?: boolean; small?: boolean; children: React.ReactNode;
}) {
  const t = useT();
  const [open, setOpen] = useState(false);
  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        <Button type="button" variant={VARIANTS[variant]} size={small ? "sm" : "default"}>{icon}{t(label)}</Button>
      </SheetTrigger>
      <SheetContent className="w-full gap-0 sm:max-w-md" {...(description ? {} : { "aria-describedby": undefined })}>
        <SheetHeader className="border-b">
          <SheetTitle className="pr-8 break-words">{t(title ?? label)}</SheetTitle>
          {description && <SheetDescription>{t(description)}</SheetDescription>}
        </SheetHeader>
        <div className="min-h-0 flex-1 overflow-y-auto p-4 text-left font-normal">
          <CloseContext.Provider value={keepOpen ? () => {} : () => setOpen(false)}>{children}</CloseContext.Provider>
        </div>
      </SheetContent>
    </Sheet>
  );
}
