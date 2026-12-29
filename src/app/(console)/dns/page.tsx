import type { Metadata } from "next";
import { Download, PlusCircle } from "lucide-react";
import { T } from "@/components/i18n";
import { ActionForm } from "@/components/shared/action-form";
import { DataTable } from "@/components/shared/data-table";
import { EmptyState } from "@/components/shared/empty-state";
import { FormSheet } from "@/components/shared/form-sheet";
import { PageHeader } from "@/components/shared/page-header";
import { PageTabs } from "@/components/shared/page-tabs";
import { SectionCard } from "@/components/shared/section-card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { addRecord, addZone, removeRecord, removeZone } from "@/features/dns/actions";
import { importRecords, updateRecord } from "@/features/platform/actions";
import { applyDnsTemplate } from "@/features/resources/actions";
import { RECORD_TYPES } from "@/lib/catalog";
import { DNS_TEMPLATES } from "@/lib/presets";
import { loadAccount } from "@/server/account";

export const metadata: Metadata = { title: "DNS Zones" };

export default async function Page() {
  const { zones } = (await loadAccount()).data;
  return (
    <>
      <PageHeader title="DNS zones" description="Add, edit, import and export records.">
        <FormSheet label="Add zone" icon={<PlusCircle />}><ActionForm action={addZone} submit="Add zone" reset fields={[{ name: "domain", label: "Domain", placeholder: "example.com", wide: true }]} /></FormSheet>
      </PageHeader>
      {!zones.length ? <EmptyState><T>No zones yet. Use “Add zone” to manage a domain’s DNS.</T></EmptyState> : (
        <PageTabs tabs={zones.map((z) => ({ label: z.domain, content: (
          <SectionCard title={z.domain} description={`${z.records.length} record(s)`} actions={<>
            <FormSheet label="Add record" small icon={<PlusCircle />}>
              <ActionForm action={addRecord} hidden={{ domain: z.domain }} submit="Add record" reset fields={[
                { name: "type", type: "select", label: "Type", options: RECORD_TYPES }, { name: "name", label: "Name", value: "@" },
                { name: "value", label: "Value", wide: true }, { name: "ttl", type: "number", label: "TTL", value: "3600" }, { name: "priority", type: "number", label: "Priority (MX/SRV)", value: "10" },
              ]} />
            </FormSheet>
            <FormSheet label="Templates" small variant="ghost" title="Apply a record template" description="Adds common records. Edit the values to match your setup.">
              <ActionForm action={applyDnsTemplate} hidden={{ domain: z.domain }} submit="Apply template" fields={[{ name: "template", type: "select", label: "Template", options: Object.keys(DNS_TEMPLATES), wide: true }]} />
            </FormSheet>
            <FormSheet label="Import" small variant="ghost" title="Import records" description="One record per line: TYPE NAME VALUE [TTL]">
              <ActionForm action={importRecords} hidden={{ domain: z.domain }} submit="Import" reset fields={[{ name: "lines", type: "textarea", label: "Records", rows: 8, placeholder: "A www 203.0.113.10 3600\nCNAME blog example.com" }]} />
            </FormSheet>
            <Button asChild variant="outline" size="sm"><a href={`/api/export/zone?domain=${encodeURIComponent(z.domain)}`}><Download /><T>Export</T></a></Button>
            <ActionForm action={removeZone} hidden={{ domain: z.domain }} submit="Remove zone" variant="danger" small confirm={`Remove ${z.domain} and all of its records?`} />
          </>}>
            <DataTable name={`dns-${z.domain}`} empty="No records yet." columns={["Type", "Name", "Value", "TTL", "Actions"]} rows={z.records.map((r) => ({
              key: r.id, tag: r.type, search: `${r.type} ${r.name} ${r.value}`, sort: [r.type, r.name, r.value, r.ttl, ""],
              cells: [
                <Badge key="t" variant="secondary" className="font-mono">{r.type}</Badge>,
                <span key="n" className="font-mono text-xs">{r.name}</span>,
                <span key="v" className="block max-w-md font-mono text-xs break-all whitespace-normal">{r.value}{r.type === "MX" || r.type === "SRV" ? ` (priority ${r.priority ?? 0})` : ""}</span>,
                r.ttl,
                <span key="a" className="flex gap-2">
                  <FormSheet label="Edit" small variant="ghost" title={`${r.type} ${r.name}`}><ActionForm action={updateRecord} hidden={{ domain: z.domain, id: r.id }} submit="Save" fields={[{ name: "value", label: "Value", value: r.value, wide: true }, { name: "ttl", type: "number", label: "TTL", value: String(r.ttl), wide: true }]} /></FormSheet>
                  <ActionForm action={removeRecord} hidden={{ domain: z.domain, id: r.id }} submit="Delete" variant="danger" small confirm={`Delete ${r.type} ${r.name}?`} />
                </span>,
              ],
            }))} />
          </SectionCard>
        ) }))} />
      )}
    </>
  );
}
