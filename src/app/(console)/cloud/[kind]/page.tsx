import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CircleCheck, CirclePause, CreditCard, PlusCircle } from "lucide-react";
import { T } from "@/components/i18n";
import { ActionForm, type FieldSpec } from "@/components/shared/action-form";
import { DataTable } from "@/components/shared/data-table";
import { DetailList } from "@/components/shared/detail-list";
import { EmptyState } from "@/components/shared/empty-state";
import { FormSheet } from "@/components/shared/form-sheet";
import { PageHeader } from "@/components/shared/page-header";
import { SectionCard } from "@/components/shared/section-card";
import { StatGrid } from "@/components/shared/stat-grid";
import { Status } from "@/components/shared/status";
import { Taka } from "@/components/shared/taka";
import { productIcon } from "@/config/nav";
import { bulkResources, cloneResource, createResource, deleteResource, resetResourceSecret, runResource, toggleResource, updateResource } from "@/features/resources/actions";
import { date } from "@/lib/catalog";
import { resourceKind, type ResourceField } from "@/lib/resources";
import type { Service } from "@/lib/types";
import { loadAccount } from "@/server/account";

export async function generateMetadata({ params }: PageProps<"/cloud/[kind]">): Promise<Metadata> {
  return { title: resourceKind((await params).kind)?.title ?? "Not found" };
}

const formField = (f: ResourceField, services: Service[], value?: string): FieldSpec => {
  const options = f.type === "server" ? services.map((s) => ({ value: s.id, label: s.hostname })) : f.options;
  return {
    name: f.name, label: f.label, hint: f.hint, wide: true, options,
    type: f.type === "select" || f.type === "server" ? "select" : f.type === "number" || f.type === "textarea" ? f.type : "text",
    value: value ?? f.value,
  };
};

export default async function Page({ params }: PageProps<"/cloud/[kind]">) {
  const { kind } = await params;
  const spec = resourceKind(kind);
  if (!spec) notFound();
  const { data } = await loadAccount();
  const items = data.resources.filter((r) => r.kind === kind);
  const monthly = items.reduce((n, r) => n + (spec.price?.(r.props) ?? 0), 0);
  const columns = spec.fields.filter((f) => f.name !== "name").slice(0, 3);
  const editable = spec.fields.filter((f) => !f.fixed);
  const needsServer = spec.fields.some((f) => f.type === "server") && !data.services.length;
  const show = (f: ResourceField, value = "") => (f.type === "server" ? data.services.find((s) => s.id === value)?.hostname ?? "removed" : value);

  return (
    <>
      <PageHeader title={spec.title} description={`${spec.note} Demo: entries are recorded, nothing is provisioned.`}>
        {!needsServer && (
          <FormSheet label={`New ${spec.one}`} icon={<PlusCircle />}>
            <ActionForm action={createResource} hidden={{ kind }} submit="Create" reset fields={spec.fields.map((f) => formField(f, data.services))} />
          </FormSheet>
        )}
      </PageHeader>
      <StatGrid items={[
        { label: "Total", value: items.length, icon: productIcon(kind) },
        { label: "Active", value: items.filter((r) => r.status === "active").length, icon: CircleCheck, tone: "success" },
        { label: "Paused", value: items.filter((r) => r.status === "paused").length, icon: CirclePause, tone: "warning" },
        { label: "Monthly cost", value: <Taka value={monthly} />, icon: CreditCard },
      ]} />
      {needsServer && <div className="mb-4"><EmptyState><T>Order a server first.</T></EmptyState></div>}
      <SectionCard>
        <DataTable bulk={{ action: bulkResources, options: [{ value: "pause", label: "Pause" }, { value: "resume", label: "Resume" }, { value: "delete", label: "Delete" }] }} name={kind} view="cards" empty={`No ${spec.title.toLowerCase()} yet.`} columns={["Name", ...columns.map((f) => f.label), "Created", "Status", "Actions"]} rows={items.map((r) => ({
          key: r.id, tag: r.status, search: `${r.name} ${Object.values(r.props).join(" ")}`,
          details: [...spec.fields.filter((f) => f.name !== "name" && !columns.includes(f)).map((f): [string, React.ReactNode] => [f.label, show(f, r.props[f.name])]), ["Monthly cost", <Taka key="c" value={spec.price?.(r.props) ?? 0} />], ["ID", r.id]],
          sort: [r.name, ...columns.map((f) => show(f, r.props[f.name])), r.created, r.status, ""],
          cells: [
            <b key="n" className="font-medium">{r.name}</b>,
            ...columns.map((f) => (f.type === "textarea" ? <code key={f.name} className="block max-w-72 truncate font-mono text-xs">{r.props[f.name]}</code> : show(f, r.props[f.name]))),
            date(r.created),
            <Status key="s" value={r.status === "active" ? "active" : "off"} />,
            <FormSheet key="m" label="Manage" small variant="ghost" title={r.name} description={spec.one} keepOpen={!!spec.secret}>
              <div className="space-y-6">
                <DetailList items={spec.fields.filter((f) => f.name !== "name").map((f) => [f.label, show(f, r.props[f.name]), f.type === "textarea" ? "text-left font-mono text-xs break-all whitespace-pre-wrap" : undefined] as const)} />
                {editable.length > 0 && <ActionForm key={JSON.stringify(r.props)} action={updateResource} hidden={{ kind, id: r.id }} submit="Save changes" fields={editable.map((f) => formField(f, data.services, r.props[f.name]))} />}
                <div className="flex flex-wrap items-start gap-3 border-t pt-5">
                  {(kind === "schedules" || kind === "backup-policies") && <ActionForm action={runResource} hidden={{ id: r.id }} submit="Run now" confirm="Run this on the server now?" />}
                  <ActionForm key={r.status} action={toggleResource} hidden={{ id: r.id }} submit={r.status === "active" ? "Pause" : "Resume"} variant="ghost" />
                  {!spec.fields.some((f) => f.name === "name" && f.type !== "text") && <ActionForm action={cloneResource} hidden={{ id: r.id }} submit="Duplicate" variant="ghost" />}
                  {spec.secret && <ActionForm action={resetResourceSecret} hidden={{ id: r.id }} submit={spec.secret} variant="ghost" confirm="The current credential stops working." />}
                  <ActionForm action={deleteResource} hidden={{ id: r.id }} submit="Delete" variant="danger" confirm={`Delete ${r.name}? This cannot be undone.`} />
                </div>
              </div>
            </FormSheet>,
          ],
        }))} />
      </SectionCard>
    </>
  );
}
