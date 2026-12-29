"use client";
import { useState } from "react";
import { Check, Copy } from "lucide-react";
import { useT } from "@/components/i18n";
import { Button } from "@/components/ui/button";

export function CopyButton({ value }: { value: string }) {
  const t = useT();
  const [done, setDone] = useState(false);
  return (
    <Button type="button" variant="outline" onClick={async () => { await navigator.clipboard.writeText(value); setDone(true); setTimeout(() => setDone(false), 1800); }}>
      {done ? <Check /> : <Copy />}
      {t(done ? "Copied ✓" : "Copy").replace(" ✓", "")}
    </Button>
  );
}
