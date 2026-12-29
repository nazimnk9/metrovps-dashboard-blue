import type { Metadata } from "next";
import { ActionForm } from "@/components/shared/action-form";
import { DetailList } from "@/components/shared/detail-list";
import { PageHeader } from "@/components/shared/page-header";
import { SectionCard } from "@/components/shared/section-card";
import { Status } from "@/components/shared/status";
import { confirmCode, sendCode, submitKyc } from "@/features/verification/actions";
import { date } from "@/lib/catalog";
import { loadAccount } from "@/server/account";

export const metadata: Metadata = { title: "Verification" };

export default async function Page() {
  const { user, data } = await loadAccount();
  const v = data.verification;
  const contacts = [["email", "Email address", user.email], ["mobile", "Mobile number", data.profile.mobile || "—"]] as const;
  return (
    <>
      <PageHeader title="Verification" description="Confirm how we can reach you and who you are." />
      <div className="grid items-start gap-4 lg:grid-cols-3">
        {contacts.map(([channel, title, value]) => (
          <SectionCard key={channel} title={title} description={value} actions={<Status value={v[channel] ? "verified" : "pending"} />}>
            {v[channel] ? null : (
              <div className="space-y-5">
                <ActionForm action={sendCode} hidden={{ channel }} submit="Send code" variant="ghost" />
                <ActionForm action={confirmCode} hidden={{ channel }} submit="Verify" fields={[{ name: "code", type: "code", label: "6 digit code", wide: true }]} />
              </div>
            )}
          </SectionCard>
        ))}
        <SectionCard title="National ID" description="Demo: do not upload a real NID" actions={<Status value={v.kyc ? "pending" : "not sent"} />}>
          {v.kyc ? (
            <DetailList items={[["Name", v.kyc.name], ["NID", `•••• ${v.kyc.last4}`], ["Submitted", date(v.kyc.at)]]} />
          ) : (
            <ActionForm action={submitKyc} submit="Submit for review" fields={[
              { name: "fullName", label: "Name as on NID", wide: true }, { name: "nid", label: "NID number", wide: true },
              { name: "front", type: "file", label: "Front side", accept: ".jpg,.jpeg,.png,.pdf", wide: true }, { name: "back", type: "file", label: "Back side", accept: ".jpg,.jpeg,.png,.pdf", wide: true },
            ]} />
          )}
        </SectionCard>
      </div>
    </>
  );
}
