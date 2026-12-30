"use client";
import { useState } from "react";
import { useT } from "@/components/i18n";
import { ActionForm } from "@/components/shared/action-form";
import { FormSelect } from "@/components/shared/form-select";
import { acceptRetention, setCancellation } from "@/features/resources/actions";
import { CANCEL_REASONS, RETENTION } from "@/lib/policy";

/** Asks why before cancelling, and makes one offer when price is the reason. */
export function CancelFlow({ id, offer }: { id: string; offer: boolean }) {
  const t = useT();
  const [reason, setReason] = useState("");
  return (
    <div className="space-y-3">
      <FormSelect label="Reason for cancelling" value={reason} onChange={setReason} options={[{ value: "", label: "Choose a reason" }, ...CANCEL_REASONS.map((r) => ({ value: r, label: r }))]} />
      {offer && reason === "Too expensive" && (
        <div className="space-y-2 rounded-2xl border border-success/30 bg-success/10 p-3">
          <p className="text-sm font-medium">{t("Stay and get 20% off this server from the next invoice.")}</p>
          <ActionForm action={acceptRetention} hidden={{ id }} submit="Accept offer and keep server" confirm={`Apply ${RETENTION.percent * 100}% off and keep the server?`} />
        </div>
      )}
      <ActionForm action={setCancellation} hidden={{ id, cancel: "true", reason }} submit="Cancel at period end" variant="ghost" confirm="Schedule this server for cancellation?" />
    </div>
  );
}
