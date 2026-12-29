import type { Metadata } from "next";
import { ShieldCheck, TriangleAlert } from "lucide-react";
import QRCode from "qrcode";
import { T } from "@/components/i18n";
import { ActionForm } from "@/components/shared/action-form";
import { CopyButton } from "@/components/shared/copy-button";
import { PageHeader } from "@/components/shared/page-header";
import { SectionCard } from "@/components/shared/section-card";
import { Status } from "@/components/shared/status";
import { setTwoFactor } from "@/features/security/actions";
import { loadAccount } from "@/server/account";

export const metadata: Metadata = { title: "Two-Factor Authentication" };

const STEPS = [
  ["Get an authenticator app", "Use Google Authenticator, Microsoft Authenticator, Authy or OneAuth."],
  ["Scan the QR code", "Open the app, tap “+” and point the camera at the QR code on this page."],
  ["Confirm your first code", "Type the 6-digit code from the app to finish enabling 2FA."],
] as const;

export default async function Page() {
  const { user, data } = await loadAccount();
  const { enabled, secret } = data.twoFactor;
  const uri = `otpauth://totp/MetroVPS:${encodeURIComponent(user.email)}?secret=${secret}&issuer=MetroVPS`;
  const qr = enabled ? "" : `data:image/svg+xml;base64,${Buffer.from(await QRCode.toString(uri, { type: "svg", margin: 1 })).toString("base64")}`;
  const code = <ActionForm key={String(enabled)} action={setTwoFactor} hidden={{ enabled: String(!enabled) }} variant={enabled ? "danger" : "primary"}
    submit={enabled ? "Disable Two-Factor Authentication" : "Enable Two-Factor Authentication"} fields={[{ name: "code", type: "code", label: "Enter the 6-digit code from the app", wide: true }]} />;
  return (
    <>
      <PageHeader title="Two-Factor Authentication" description="Add a second step at sign-in so a stolen password is not enough.">
        <Status value={enabled ? "active" : "off"} />
      </PageHeader>
      {enabled ? (
        <SectionCard title={<span className="flex items-center gap-2"><ShieldCheck className="size-5 text-success" /><T>Two-factor is on</T></span>} description="Sign-in asks for a code from your authenticator app.">
          {code}
        </SectionCard>
      ) : (
        <div className="grid items-start gap-4 lg:grid-cols-2">
          <SectionCard title="Setup instructions" contentClassName="space-y-5">
            <ol className="space-y-4">
              {STEPS.map(([title, text], i) => (
                <li key={title} className="flex gap-3">
                  <span className="grid size-7 shrink-0 place-items-center rounded-full bg-muted text-xs font-semibold">{i + 1}</span>
                  <span><b className="block text-sm font-medium"><T>{title}</T></b><span className="text-sm text-muted-foreground"><T>{text}</T></span></span>
                </li>
              ))}
            </ol>
            <div className="space-y-2 rounded-lg border p-4">
              <p className="text-sm font-medium"><T>Can’t scan? Enter this key manually</T></p>
              <div className="flex flex-wrap items-center gap-2">
                <code className="min-w-0 flex-1 rounded-md bg-muted px-3 py-2 font-mono text-sm break-all">{secret}</code>
                <CopyButton value={secret} />
              </div>
            </div>
            <p className="flex items-start gap-2 rounded-md border border-warning/30 bg-warning/10 p-3 text-sm"><TriangleAlert className="mt-0.5 size-4 shrink-0 text-warning" /><T>Keep the key somewhere safe. Contact support if you lose access to your authenticator.</T></p>
          </SectionCard>
          <SectionCard title="Scan QR code" contentClassName="space-y-5">
            <img src={qr} alt="QR code for your authenticator app" width={220} height={220} className="mx-auto rounded-lg border bg-white p-3" />
            {code}
          </SectionCard>
        </div>
      )}
    </>
  );
}
