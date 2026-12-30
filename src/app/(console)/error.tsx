"use client";
import { TriangleAlert } from "lucide-react";
import { useT, Title } from "@/components/i18n";
import { Button } from "@/components/ui/button";

export default function ErrorPage({ reset }: { error: Error; reset: () => void }) {
  const t = useT();
  return (
    <div className="mx-auto mt-10 max-w-lg overflow-hidden rounded-3xl border bg-card text-center shadow-soft">
      <div aria-hidden className="h-3 bg-[repeating-linear-gradient(135deg,var(--destructive)_0_14px,transparent_14px_28px)]" />
      <div className="space-y-3 p-8">
        <TriangleAlert className="mx-auto size-11 text-destructive" />
        <h1 className="text-2xl font-bold tracking-tight"><Title>Something went wrong</Title></h1>
        <p className="text-sm text-muted-foreground">{t("The details were logged on the server. Try again, or open a support ticket if it keeps happening.")}</p>
        <Button onClick={reset}>{t("Try again")}</Button>
      </div>
    </div>
  );
}
