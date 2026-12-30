"use client";
import type { Route } from "next";
import Link from "next/link";
import { startTransition, useActionState, useId, useRef, useState } from "react";
import { Check, Circle, Eye, EyeOff, LoaderCircle } from "lucide-react";
import { cn } from "cn";
import { useT, Title } from "@/components/i18n";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import type { FormState } from "@/lib/types";
import { FileDrop } from "./file-drop";
import { FieldError, Notice } from "./form-feedback";
import { FormSelect } from "./form-select";
import { useCloseSheet, VARIANTS, type Variant } from "./form-sheet";
import { Taka } from "./taka";
import { toast } from "./toaster";

export interface FieldSpec {
  name: string; label?: string;
  type?: "text" | "email" | "number" | "password" | "select" | "textarea" | "radio" | "toggle" | "file" | "code";
  options?: (string | { value: string; label: string; amount?: number })[];
  value?: string; checked?: boolean; placeholder?: string; hint?: string; readOnly?: boolean;
  accept?: string; rows?: number; step?: string; wide?: boolean; rules?: boolean; quick?: number[];
}
type Action = (state: FormState, form: FormData) => Promise<FormState>;

const RULES: [string, RegExp][] = [["At least 8 characters", /.{8,}/], ["One upper case letter", /[A-Z]/], ["One lower case letter", /[a-z]/], ["Not entirely numeric", /\D/]];
const option = (o: string | { value: string; label: string; amount?: number }) => (typeof o === "string" ? { value: o, label: o } : o);

function Toggle({ field, id }: { field: FieldSpec; id: string }) {
  const t = useT();
  const [on, setOn] = useState(!!field.checked);
  return (
    <div className="flex items-center justify-between gap-3 rounded-2xl border bg-background/60 p-4 transition-colors has-data-[state=checked]:border-primary/50 has-data-[state=checked]:bg-accent sm:col-span-2">
      <Label htmlFor={id} className="flex-1 cursor-pointer">{t(field.label ?? field.name)}</Label>
      {on && <input type="hidden" name={field.name} value="on" />}
      <Switch id={id} checked={on} onCheckedChange={setOn} />
    </div>
  );
}

function Control({ field, id, invalid }: { field: FieldSpec; id: string; invalid: boolean }) {
  const { name, type = "text", value, options = [] } = field;
  const t = useT();
  const [typed, setTyped] = useState(value ?? "");
  const [show, setShow] = useState(false);
  // Fields without a visible label still need an accessible name.
  const autoLabel = field.label ? undefined : t(field.placeholder ?? name);
  const labelledBy = field.label ? `${id}-label` : undefined;
  const a11y = { id, "aria-label": autoLabel, "aria-invalid": invalid || undefined };

  if (type === "select") return <FormSelect name={name} defaultValue={value} options={options} labelledBy={labelledBy} label={autoLabel} />;
  if (type === "textarea") return <Textarea name={name} rows={field.rows ?? 5} defaultValue={value} placeholder={field.placeholder && t(field.placeholder)} {...a11y} />;
  if (type === "file") return <FileDrop name={name} accept={field.accept} label={field.label ?? autoLabel} />;
  if (type === "radio") {
    return (
      <RadioGroup name={name} defaultValue={value ?? option(options[0]!).value} aria-labelledby={labelledBy} className="gap-2 sm:grid-cols-2">
        {options.map(option).map((o) => (
          <Label key={o.value} className="flex cursor-pointer items-center gap-3 rounded-2xl border bg-background/60 p-4 font-semibold transition-all hover:border-primary/50 has-data-[state=checked]:border-primary has-data-[state=checked]:bg-accent">
            <RadioGroupItem value={o.value} />
            <span className="min-w-0 flex-1">{t(o.label)}</span>
            {o.amount !== undefined && <Taka value={o.amount} className="text-muted-foreground" />}
          </Label>
        ))}
      </RadioGroup>
    );
  }
  if (type === "code") {
    return <Input name={name} inputMode="numeric" maxLength={6} autoComplete="one-time-code" placeholder="••••••" className="h-14 text-center font-mono text-2xl tracking-[0.6em] tabular-nums" {...a11y} />;
  }
  return (
    <>
      <div className="relative">
        {name === "amount" && <span aria-hidden className="pointer-events-none absolute top-1/2 left-4 -translate-y-1/2 text-sm text-muted-foreground">৳</span>}
        <Input name={name} type={type === "password" && show ? "text" : type} readOnly={field.readOnly} step={field.step} placeholder={field.placeholder && t(field.placeholder)}
          {...(field.quick ? { value: typed } : { defaultValue: value })} onChange={(e) => setTyped(e.target.value)}
          className={cn(name === "amount" && "pl-9 font-mono font-bold", field.quick && "h-14 text-xl", type === "password" && "pr-10")} {...a11y} />
        {type === "password" && (
          <Button type="button" variant="ghost" size="icon" onClick={() => setShow(!show)} aria-label={t(show ? "Hide" : "Show")} className="absolute top-1/2 right-0.5 size-8 -translate-y-1/2 text-muted-foreground">
            {show ? <EyeOff /> : <Eye />}
          </Button>
        )}
      </div>
      {field.quick && (
        <div className="flex flex-wrap gap-2">
          {field.quick.map((n) => (
            <Button key={n} type="button" size="sm" variant={typed === String(n) ? "default" : "outline"} aria-pressed={typed === String(n)} onClick={() => setTyped(String(n))}><Taka value={n} /></Button>
          ))}
        </div>
      )}
      {field.rules && (
        <ul className="grid gap-1 sm:grid-cols-2">
          {RULES.map(([label, rule]) => {
            const ok = rule.test(typed);
            const Icon = ok ? Check : Circle;
            return <li key={label} className={cn("flex items-center gap-1.5 text-xs text-muted-foreground", ok && "text-success")}><Icon className="size-3" />{t(label)}</li>;
          })}
        </ul>
      )}
    </>
  );
}

/**
 * One form for every server action: field errors, pending state, toast and an optional
 * confirmation step. Typed values are kept when the server rejects them.
 */
export function ActionForm({ action, fields = [], hidden = {}, submit, variant = "primary", confirm, reset, cancel, className, small }: {
  action: Action; fields?: FieldSpec[]; hidden?: Record<string, string>; submit: string;
  variant?: Variant; confirm?: string; reset?: boolean; cancel?: { href: Route; label?: string }; className?: string; small?: boolean;
}) {
  const t = useT();
  const close = useCloseSheet();
  // Bumping this remounts the fields, which is how a successful `reset` form is cleared.
  const [round, setRound] = useState(0);
  const [asking, setAsking] = useState(false);
  const [state, dispatch, pending] = useActionState(async (previous: FormState, data: FormData) => {
    const result = await action(previous, data);
    if (result.ok) {
      if (result.message) toast(result.message);
      if (reset) setRound((n) => n + 1);
      // A one-time secret has to stay on screen.
      if (!result.secret) close();
    }
    return result;
  }, {});
  const uid = useId();
  const form = useRef<HTMLFormElement>(null);
  const send = () => { const data = new FormData(form.current!); startTransition(() => dispatch(data)); };

  return (
    <>
      <form ref={form} noValidate className={cn(fields.length ? "grid gap-4 sm:grid-cols-2" : "inline-grid gap-2", className)}
        onSubmit={(e) => { e.preventDefault(); e.stopPropagation(); if (confirm) setAsking(true); else send(); }}>
        {Object.entries(hidden).map(([k, v]) => <input key={k} type="hidden" name={k} value={v} />)}
        {fields.map((f) => {
          const id = `${uid}${f.name}`;
          const error = state.errors?.[f.name]?.[0];
          if (f.type === "toggle") return <Toggle key={`${f.name}${round}`} field={f} id={id} />;
          return (
            <div key={`${f.name}${round}`} className={cn("grid content-start gap-2", (f.wide || f.type === "textarea") && "sm:col-span-2")}>
              {f.label && <Label id={`${id}-label`} htmlFor={id}>{t(f.label)}</Label>}
              <Control field={f} id={id} invalid={!!error} />
              {f.hint && <span className="text-xs text-muted-foreground">{t(f.hint)}</span>}
              <FieldError message={error} />
            </div>
          );
        })}
        <div className={cn("space-y-3", fields.length > 0 && "sm:col-span-2")}>
          {!state.ok && <Notice state={state} />}
          {state.secret && <p className="rounded-2xl border-2 border-dashed border-warning/60 bg-warning/10 p-4 font-mono text-xs break-all">{state.secret}</p>}
          <div className={cn("flex gap-2", fields.length > 0 && !small && "flex-col-reverse sm:flex-row sm:justify-end")}>
            {cancel && <Button asChild variant="outline"><Link href={cancel.href}>{t(cancel.label ?? "Cancel")}</Link></Button>}
            <Button type="submit" variant={VARIANTS[variant]} size={small ? "sm" : "default"} disabled={pending}>
              {pending && <LoaderCircle className="animate-spin" />}
              {t(submit)}
            </Button>
          </div>
        </div>
      </form>
      {confirm && (
        <AlertDialog open={asking} onOpenChange={setAsking}>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle><Title>Please confirm</Title></AlertDialogTitle>
              <AlertDialogDescription>{t(confirm)}</AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>{t("Cancel")}</AlertDialogCancel>
              <AlertDialogAction data-confirm variant={VARIANTS[variant]} onClick={send}>{t(submit)}</AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      )}
    </>
  );
}
