"use client";
import { Printer } from "lucide-react";
import { useT } from "@/components/i18n";
import { Button } from "@/components/ui/button";

export function PrintButton() {
  const t = useT();
  return <Button type="button" onClick={() => window.print()}><Printer />{t("Print / Save PDF")}</Button>;
}
