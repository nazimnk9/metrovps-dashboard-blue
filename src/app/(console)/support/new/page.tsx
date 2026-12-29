import type { Metadata } from "next";
import { T } from "@/components/i18n";
import { ActionForm } from "@/components/shared/action-form";
import { PageHeader } from "@/components/shared/page-header";
import { SectionCard } from "@/components/shared/section-card";
import { createTicket } from "@/features/support/actions";
import { DEPARTMENTS, PRIORITIES } from "@/lib/catalog";
import { loadAccount } from "@/server/account";

export const metadata: Metadata = { title: "Open Ticket" };

export default async function Page() {
  const { services } = (await loadAccount()).data;
  return (
    <>
      <PageHeader title="Open a Support Ticket" description="Tell us what you need help with and our team will get back to you soon." />
      <div className="grid items-start gap-4 lg:grid-cols-[minmax(0,1fr)_20rem]">
        <SectionCard title="New request">
          <ActionForm action={createTicket} submit="Create Ticket" cancel={{ href: "/support", label: "Cancel" }} fields={[
            { name: "department", type: "select", label: "Department *", options: [{ value: "", label: "Select Department" }, ...DEPARTMENTS.map((d) => ({ value: d, label: d }))] },
            { name: "priority", type: "select", label: "Priority", options: PRIORITIES, value: "Medium" },
            { name: "service", type: "select", label: "Related Service", options: ["None", ...services.map((s) => s.hostname)], wide: true },
            { name: "subject", label: "Subject *", wide: true },
            { name: "body", type: "textarea", label: "Message *", rows: 7, hint: "Include what happened, any error you see, and what you already tried." },
            { name: "attachment", type: "file", label: "Attachment", accept: ".jpg,.jpeg,.png,.gif", hint: "Images only (jpg, png, gif). Max 8 MB.", wide: true },
          ]} />
        </SectionCard>
        <SectionCard title="Before you send">
          <ul className="list-disc space-y-2 pl-4 text-sm text-muted-foreground"><li><T>Include the exact error message.</T></li><li><T>Pick the related server.</T></li><li><T>Never send passwords or private keys.</T></li></ul>
        </SectionCard>
      </div>
    </>
  );
}
