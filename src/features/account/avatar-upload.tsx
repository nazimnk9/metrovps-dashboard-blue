"use client";
import { useState } from "react";
import { Upload } from "lucide-react";
import { useT } from "@/components/i18n";
import { UserAvatar } from "@/components/layout/user-menu";
import { Button } from "@/components/ui/button";

/** Local preview only. Storing the picture belongs to the real backend. */
export function AvatarUpload({ name }: { name: string }) {
  const t = useT();
  const [preview, setPreview] = useState("");
  const [error, setError] = useState("");
  function pick(file?: File) {
    if (!file) return;
    if (!/^image\/(jpeg|png|gif)$/.test(file.type) || file.size > 1024 * 1024) return setError("Use a JPG, GIF or PNG up to 1 MB.");
    setError("");
    setPreview(URL.createObjectURL(file));
  }
  return (
    <div className="flex flex-col items-center gap-3">
      {preview ? <img src={preview} alt="New profile picture" className="size-28 rounded-full object-cover ring-4 ring-primary ring-offset-4 ring-offset-card" /> : <UserAvatar name={name} className="size-28 ring-4 ring-primary ring-offset-4 ring-offset-card **:text-2xl" />}
      <Button asChild variant="outline" size="sm">
        <label><Upload />{t("Upload")}<input type="file" accept="image/jpeg,image/png,image/gif" className="sr-only" onChange={(e) => pick(e.target.files?.[0])} /></label>
      </Button>
      <p className="text-xs text-muted-foreground">{t(error || "JPG, GIF or PNG, up to 1 MB. Demo: preview only.")}</p>
    </div>
  );
}
