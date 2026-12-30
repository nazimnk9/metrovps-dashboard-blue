"use client";
import { useState } from "react";
import { FileCheck, Upload } from "lucide-react";
import { cn } from "cn";
import { useT } from "@/components/i18n";

/** Drop area around a real file input, so drag and drop and keyboard both work. */
export function FileDrop({ name, accept, label }: { name: string; accept?: string; label?: string }) {
  const t = useT();
  const [file, setFile] = useState("");
  const Icon = file ? FileCheck : Upload;
  return (
    <span className={cn("relative flex items-center gap-3 rounded-3xl border-2 border-dashed bg-background/60 p-5 transition-colors hover:border-primary has-focus-visible:ring-[3px] has-focus-visible:ring-ring/50", file && "border-success bg-success/5")}>
      <span className={cn("grid size-10 shrink-0 place-items-center rounded-2xl bg-muted text-muted-foreground", file && "bg-success/10 text-success")}><Icon className="size-4" /></span>
      <span className="min-w-0">
        <span className="block truncate text-sm font-medium">{file || t("Drop a file here")}</span>
        <span className="block text-xs text-muted-foreground">{t(file ? "Click to choose another" : "or click to browse")}</span>
      </span>
      <input type="file" name={name} accept={accept} aria-label={label ?? "Upload file"} onChange={(e) => setFile(e.target.files?.[0]?.name ?? "")} className="absolute inset-0 cursor-pointer opacity-0" />
    </span>
  );
}
