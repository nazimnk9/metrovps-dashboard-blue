import type { Metadata } from "next";
import { Bell, Building2, Contact, User, UserX } from "lucide-react";
import { ActionForm } from "@/components/shared/action-form";
import { DetailList } from "@/components/shared/detail-list";
import { PageHeader } from "@/components/shared/page-header";
import { PageTabs } from "@/components/shared/page-tabs";
import { SectionCard } from "@/components/shared/section-card";
import { Separator } from "@/components/ui/separator";
import { saveGeneral, saveInformation, savePreferences } from "@/features/account/actions";
import { AvatarUpload } from "@/features/account/avatar-upload";
import { createTicket } from "@/features/support/actions";
import { loadAccount } from "@/server/account";

export const metadata: Metadata = { title: "My Profile" };

export default async function Page() {
  const { user, data } = await loadAccount();
  const { profile: p, preferences: e } = data;
  return (
    <>
      <PageHeader title="My Profile" description="Your details, billing contacts and notification preferences." />
      <Separator className="mb-6" />
      <PageTabs vertical tabs={[
        { label: "Profile", icon: <User />, content: (
          <SectionCard contentClassName="grid gap-6 xl:grid-cols-[18rem_minmax(0,1fr)] xl:items-center">
            <div className="space-y-4">
              <AvatarUpload name={user.name} />
              <div className="text-center"><h2 className="text-lg font-semibold">{user.name}</h2><p className="text-sm break-all text-muted-foreground">{user.email}</p></div>
            </div>
            <DetailList items={[["Company", p.company || "—"], ["City", p.city || "—"], ["Referred by", p.referredBy]]} />
          </SectionCard>
        ) },
        { label: "General", icon: <Building2 />, content: (
          <SectionCard title="General"><ActionForm action={saveGeneral} submit="Save changes" fields={[
            { name: "company", label: "Company name", value: p.company, wide: true }, { name: "billingEmail", label: "Billing e-mail", value: p.billingEmail, hint: "Separate several addresses with commas" },
            { name: "abuseEmail", label: "Abuse e-mail", value: p.abuseEmail, hint: "Optional" },
          ]} /></SectionCard>
        ) },
        { label: "Contact", icon: <Contact />, content: (
          <SectionCard title="Contact"><ActionForm action={saveInformation} submit="Save changes" fields={[
            { name: "mobile", label: "Mobile", value: p.mobile }, { name: "city", label: "City", value: p.city }, { name: "address", label: "Address", value: p.address, wide: true }, { name: "country", label: "Country", value: p.country },
          ]} /></SectionCard>
        ) },
        { label: "Email preferences", icon: <Bell />, content: (
          <SectionCard title="Email preferences"><ActionForm action={savePreferences} submit="Save preferences" fields={[
            { name: "invoices", type: "toggle", label: "Invoices and payments", checked: e.invoices }, { name: "renewals", type: "toggle", label: "Renewal reminders", checked: e.renewals },
            { name: "tickets", type: "toggle", label: "Ticket replies", checked: e.tickets }, { name: "offers", type: "toggle", label: "Offers and news", checked: e.offers },
          ]} /></SectionCard>
        ) },
        { label: "Close account", icon: <UserX />, content: (
          <SectionCard title="Close account" description="This opens a ticket. Nothing is deleted until our team confirms with you.">
            <ActionForm action={createTicket} hidden={{ department: "Billing", priority: "Medium", service: "None", subject: "Account closure request" }} submit="Request closure" variant="danger" confirm="Send an account closure request?"
              fields={[{ name: "body", type: "textarea", label: "Why are you leaving?", rows: 4 }]} />
          </SectionCard>
        ) },
      ]} />
    </>
  );
}
