import type { Metadata } from "next";
import { T } from "@/components/i18n";
import { ActionForm } from "@/components/shared/action-form";
import { PageHeader } from "@/components/shared/page-header";
import { SectionCard } from "@/components/shared/section-card";
import { changePassword } from "@/features/security/actions";
import { loadAccount } from "@/server/account";

export const metadata: Metadata = { title: "Change Password" };

export default async function Page() {
  await loadAccount();
  return (
    <>
      <PageHeader title="Change Password" description="Use a password you don't reuse anywhere else." />
      <div className="grid items-start gap-4 lg:grid-cols-[minmax(0,1fr)_20rem]">
        <SectionCard title="New password">
          <ActionForm action={changePassword} submit="Save changes" reset fields={[
            { name: "current", type: "password", label: "Old Password", wide: true }, { name: "password", type: "password", label: "New Password", rules: true, wide: true }, { name: "confirm", type: "password", label: "Retype New Password", wide: true },
          ]} />
        </SectionCard>
        <SectionCard title="Tips"><ul className="list-disc space-y-2 pl-4 text-sm text-muted-foreground"><li><T>Use a password manager.</T></li><li><T>Never reuse a password.</T></li><li><T>Turn on two-factor sign-in.</T></li></ul></SectionCard>
      </div>
    </>
  );
}
