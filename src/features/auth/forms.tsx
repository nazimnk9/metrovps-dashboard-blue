"use client";
import Link from "next/link";
import { useActionState, useState } from "react";
import { Mail, ShieldCheck, Sparkles } from "lucide-react";
import { useT } from "@/components/i18n";
import { FieldError, Notice, SubmitButton } from "@/components/shared/form-feedback";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { demoLogin, login, register, requestReset, resetPassword } from "./actions";
import { Field, PasswordField, StrengthMeter } from "./fields";

const link = "font-medium text-primary underline-offset-4 hover:underline";
const code = "h-12 text-center text-xl tracking-[0.6em] tabular-nums";

export function LoginForm({ demoAvailable }: { demoAvailable?: boolean }) {
  const t = useT();
  const [state, action] = useActionState(login, {});
  const [demoState, demoAction] = useActionState(demoLogin, {});
  const [caps, setCaps] = useState(false);
  // Controlled so React's form reset after the first action does not clear them before the 2FA step.
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [remember, setRemember] = useState(false);

  return (
    <div className="space-y-4">
      <form action={action} className="grid gap-4" noValidate>
        <Field label="Email address" name="email" type="email" autoComplete="username" placeholder="you@company.com" value={email} onChange={(e) => setEmail(e.target.value)} errors={state.errors?.email} />
        <div>
          <PasswordField label="Password" name="password" autoComplete="current-password" placeholder="Enter your password" errors={state.errors?.password}
            value={password} onChange={(e) => setPassword(e.target.value)} onCapsLock={setCaps} />
          {caps && <p className="mt-1.5 text-xs font-medium text-warning">{t("Caps Lock is on.")}</p>}
        </div>
        {state.needCode && (
          <div className="space-y-3 rounded-2xl border border-primary/30 bg-accent p-4">
            <p className="flex items-center gap-2 text-sm font-semibold text-accent-foreground"><ShieldCheck className="size-4" />{t("Two-factor verification")}</p>
            <p className="text-xs text-muted-foreground">{t("Open your authenticator app and enter the current 6-digit code for this account.")}</p>
            <Field label="Authenticator code" name="code" inputMode="numeric" autoComplete="one-time-code" maxLength={6} placeholder="000000" autoFocus hint="6 digits" errors={state.errors?.code} className={`${code} bg-background`} />
          </div>
        )}
        <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
          <Label className="font-normal">
            {remember && <input type="hidden" name="remember" value="on" />}
            <Checkbox checked={remember} onCheckedChange={(v) => setRemember(v === true)} />{t("Remember me")}
          </Label>
          <Link href="/forgot-password" className={link}>{t("Forgot password?")}</Link>
        </div>
        <Notice state={state} />
        <SubmitButton className="w-full">{t(state.needCode ? "Verify and sign in" : "Sign in")}</SubmitButton>
      </form>

      {demoAvailable && (
        <>
          <div className="flex items-center gap-3 text-xs text-muted-foreground uppercase"><Separator className="flex-1" />{t("or")}<Separator className="flex-1" /></div>
          <form action={demoAction}>
            <SubmitButton variant="outline" className="w-full"><Sparkles />{t("Try the demo account")}</SubmitButton>
          </form>
          <Notice state={demoState} />
          <p className="text-center text-xs text-muted-foreground">{t("One click into a workspace filled with sample servers, invoices and tickets.")}</p>
        </>
      )}

      <p className="text-center text-sm text-muted-foreground">{t("New to MetroVPS?")} <Link href="/register" className={link}>{t("Create an account")}</Link></p>
    </div>
  );
}

export function RegisterForm({ referral }: { referral?: string }) {
  const t = useT();
  const [state, action] = useActionState(register, {});
  // Controlled so values survive React's form reset after a server action.
  const [v, setV] = useState({ name: "", mobile: "", email: "", password: "", confirm: "" });
  const [agree, setAgree] = useState(false);
  const bind = (key: keyof typeof v) => ({
    name: key, value: v[key], errors: state.errors?.[key],
    onChange: (e: React.ChangeEvent<HTMLInputElement>) => setV({ ...v, [key]: e.target.value }),
  });

  return (
    <div className="space-y-4">
      <form action={action} className="grid gap-4" noValidate>
        {referral && <input type="hidden" name="ref" value={referral} />}
        <Field label="Full name (as on legal document)" autoComplete="name" placeholder="e.g. Ayesha Rahman" {...bind("name")} />
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Mobile number" type="tel" inputMode="tel" autoComplete="tel" placeholder="+8801XXXXXXXXX" {...bind("mobile")} />
          <Field label="Email address" type="email" autoComplete="email" placeholder="you@company.com" {...bind("email")} />
        </div>
        <PasswordField label="Password" autoComplete="new-password" placeholder="Create a strong password" {...bind("password")} />
        <StrengthMeter password={v.password} />
        <PasswordField label="Confirm password" autoComplete="new-password" placeholder="Type it again" {...bind("confirm")} />
        {v.confirm && v.confirm === v.password && <p className="-mt-2 text-xs font-medium text-success">{t("Passwords match")}</p>}
        <div>
          <Label className="items-start font-normal text-muted-foreground">
            {agree && <input type="hidden" name="agree" value="on" />}
            <Checkbox checked={agree} onCheckedChange={(c) => setAgree(c === true)} />
            <span className="leading-snug">
              {t("I agree to the")} <a className={link} href="https://metrovps.com/legal/terms-of-service" target="_blank" rel="noreferrer">{t("Terms")}</a> {t("and")}{" "}
              <a className={link} href="https://metrovps.com/legal/privacy-policy" target="_blank" rel="noreferrer">{t("Privacy Policy")}</a>.
            </span>
          </Label>
          <FieldError message={state.errors?.agree?.[0]} />
        </div>
        <Notice state={state} />
        <SubmitButton className="w-full">{t("Create account")}</SubmitButton>
      </form>
      <p className="text-center text-sm text-muted-foreground">{t("Already have an account?")} <Link href="/login" className={link}>{t("Sign in")}</Link></p>
    </div>
  );
}

export function ForgotForm() {
  const t = useT();
  const [state, action] = useActionState(requestReset, {});
  const [reset, resetAction] = useActionState(resetPassword, {});
  const [email, setEmail] = useState("");
  const back = <p className="text-center text-sm"><Link href="/login" className={link}>{t("Back to sign in")}</Link></p>;

  if (!state.resetEmail) {
    return (
      <form action={action} className="grid gap-4" noValidate>
        <Field label="Email address" name="email" type="email" autoComplete="email" placeholder="you@company.com" value={email} onChange={(e) => setEmail(e.target.value)} errors={state.errors?.email} />
        <Notice state={state} />
        <SubmitButton className="w-full">{t("Send reset code")}</SubmitButton>
        {back}
      </form>
    );
  }
  return (
    <div className="space-y-4">
      <div className="rounded-2xl border border-primary/30 bg-accent p-4 text-sm">
        <p className="flex items-center gap-2 font-semibold text-accent-foreground"><Mail className="size-4" />{t("Check your inbox")}</p>
        <p className="mt-1 text-muted-foreground">{t("We generated a 6-digit reset code for")} <b className="break-all text-foreground">{state.resetEmail}</b>.</p>
        {state.resetCode && (
          <p className="mt-3 rounded-md border border-dashed bg-background px-3 py-2 text-xs text-muted-foreground">
            {t("Demo mode — no email is sent. Your code is")} <b className="font-mono text-base tracking-[0.3em] text-primary">{state.resetCode}</b>
          </p>
        )}
      </div>
      <form action={resetAction} className="grid gap-4" noValidate>
        <input type="hidden" name="email" value={state.resetEmail} />
        <Field label="Reset code" name="code" inputMode="numeric" autoComplete="one-time-code" maxLength={6} placeholder="000000" defaultValue={state.resetCode ?? ""} hint="6 digits" errors={reset.errors?.code} className={code} />
        <PasswordField label="New password" name="password" autoComplete="new-password" placeholder="At least 8 characters" errors={reset.errors?.password} />
        <PasswordField label="Confirm new password" name="confirm" autoComplete="new-password" placeholder="Type it again" errors={reset.errors?.confirm} />
        <p className="text-xs text-muted-foreground">{t("Use 8+ characters with an upper case letter, a lower case letter and at least one non-numeric character.")}</p>
        <Notice state={reset} />
        <SubmitButton className="w-full">{t("Update password")}</SubmitButton>
        {back}
      </form>
    </div>
  );
}
