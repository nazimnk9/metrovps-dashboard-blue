"use client";
import { useState } from "react";
import { Check, Circle, Eye, EyeOff } from "lucide-react";
import { cn } from "cn";
import { useT } from "@/components/i18n";
import { FieldError } from "@/components/shared/form-feedback";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

type FieldProps = React.ComponentProps<"input"> & { label: string; name: string; errors?: string[]; hint?: string };

export function Field({ label, errors, hint, className, placeholder, ...props }: FieldProps) {
  const t = useT();
  return (
    <div className="grid content-start gap-2">
      <Label htmlFor={props.name} className="justify-between">
        {t(label)}
        {hint && <span className="text-xs font-normal text-muted-foreground">{t(hint)}</span>}
      </Label>
      <Input id={props.name} aria-invalid={!!errors} placeholder={placeholder && t(placeholder)} className={className} {...props} />
      <FieldError message={errors?.[0]} />
    </div>
  );
}

export function PasswordField({ label, errors, onCapsLock, placeholder, ...props }: FieldProps & { onCapsLock?: (on: boolean) => void }) {
  const t = useT();
  const [show, setShow] = useState(false);
  const caps = onCapsLock && ((e: React.KeyboardEvent<HTMLInputElement>) => onCapsLock(e.getModifierState?.("CapsLock") ?? false));
  return (
    <div className="grid content-start gap-2">
      <Label htmlFor={props.name}>{t(label)}</Label>
      <div className="relative">
        <Input id={props.name} aria-invalid={!!errors} placeholder={placeholder && t(placeholder)} {...props} type={show ? "text" : "password"} className="pr-10" onKeyDown={caps} onKeyUp={caps} />
        <Button type="button" variant="ghost" size="icon" onClick={() => setShow(!show)} aria-label={t(show ? "Hide password" : "Show password")} aria-pressed={show} className="absolute top-1/2 right-0.5 size-8 -translate-y-1/2 text-muted-foreground">
          {show ? <EyeOff /> : <Eye />}
        </Button>
      </div>
      <FieldError message={errors?.[0]} />
    </div>
  );
}

const RULES: [string, (p: string) => boolean][] = [
  ["8+ characters", (p) => p.length >= 8],
  ["Upper case", (p) => /[A-Z]/.test(p)],
  ["Lower case", (p) => /[a-z]/.test(p)],
  ["Not only numbers", (p) => /\D/.test(p)],
];
const STRENGTH = [["—", "bg-muted"], ["Weak", "bg-destructive"], ["Fair", "bg-warning"], ["Good", "bg-primary"], ["Strong", "bg-success"]] as const;

export function StrengthMeter({ password }: { password: string }) {
  const t = useT();
  const score = password ? RULES.filter(([, test]) => test(password)).length : 0;
  const [label, bar] = STRENGTH[score]!;
  return (
    <div className="space-y-2 rounded-2xl border p-4">
      <p className="flex justify-between text-xs font-medium"><span className="text-muted-foreground">{t("Password strength")}</span><span>{t(label)}</span></p>
      <div aria-hidden className="grid grid-cols-4 gap-1.5">
        {RULES.map(([rule], i) => <span key={rule} className={cn("h-1.5 rounded-full", i < score ? bar : "bg-muted")} />)}
      </div>
      <ul className="grid grid-cols-2 gap-1">
        {RULES.map(([rule, test]) => {
          const ok = test(password);
          const Icon = ok ? Check : Circle;
          return <li key={rule} className={cn("flex items-center gap-1.5 text-xs text-muted-foreground", ok && "text-success")}><Icon className="size-3" />{t(rule)}</li>;
        })}
      </ul>
    </div>
  );
}
