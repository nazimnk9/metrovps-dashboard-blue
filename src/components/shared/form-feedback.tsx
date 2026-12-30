"use client";
import { useFormStatus } from "react-dom";
import { CircleAlert, CircleCheck, LoaderCircle } from "lucide-react";
import { useT } from "@/components/i18n";
import { Button } from "@/components/ui/button";
import type { FormState } from "@/lib/types";

/** Form-level result message. */
export function Notice({ state }: { state: FormState }) {
  const t = useT();
  if (!state.message) return null;
  const Icon = state.ok ? CircleCheck : CircleAlert;
  return (
    <p role={state.ok ? "status" : "alert"} className={state.ok
      ? "flex items-start gap-2 rounded-2xl border border-success/30 bg-success/10 px-3 py-2 text-sm text-success"
      : "flex items-start gap-2 rounded-2xl border border-destructive/30 bg-destructive/10 px-3 py-2 text-sm text-destructive"}>
      <Icon aria-hidden className="mt-0.5 size-4 shrink-0" />
      <span>{t(state.message)}</span>
    </p>
  );
}

export function FieldError({ message }: { message?: string }) {
  const t = useT();
  return message ? <span role="alert" className="block text-xs font-medium text-destructive">{t(message)}</span> : null;
}

/** Submit button for a plain `<form action>`, with its own pending state. */
export function SubmitButton({ children, ...props }: React.ComponentProps<typeof Button>) {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" disabled={pending} {...props}>
      {pending && <LoaderCircle className="animate-spin" />}
      {children}
    </Button>
  );
}
