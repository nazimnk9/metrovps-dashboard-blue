import type { Metadata } from "next";
import Link from "next/link";
import { Database, History, PlusCircle, RefreshCw, ShieldAlert } from "lucide-react";
import { T } from "@/components/i18n";
import { ActionForm } from "@/components/shared/action-form";
import { DataTable } from "@/components/shared/data-table";
import { FormSheet } from "@/components/shared/form-sheet";
import { PageHeader } from "@/components/shared/page-header";
import { SectionCard } from "@/components/shared/section-card";
import { StatGrid } from "@/components/shared/stat-grid";
import { createSnapshot, deleteSnapshot, restoreSnapshot } from "@/features/services/actions";
import { dateTime, SNAPSHOT_LIMIT } from "@/lib/catalog";
import { loadAccount } from "@/server/account";

export const metadata: Metadata = { title: "Backups" };

export default async function Page() {
  const { services } = (await loadAccount()).data;
  const snaps = services.flatMap((s) => s.snapshots.map((snap) => ({ s, snap }))).sort((a, b) => b.snap.createdAt.localeCompare(a.snap.createdAt));
  const mb = snaps.reduce((n, x) => n + x.snap.sizeMb, 0);
  return (
    <>
      <PageHeader title="Backups" description={`Snapshots from every server in one place. Up to ${SNAPSHOT_LIMIT} per server.`}>
        {services.length > 0 && (
          <FormSheet label="New snapshot" icon={<PlusCircle />}>
            <ActionForm action={createSnapshot} submit="Create snapshot" reset fields={[{ name: "id", type: "select", label: "Server", options: services.map((s) => ({ value: s.id, label: s.hostname })), wide: true }, { name: "label", label: "Snapshot name", placeholder: "Before upgrade", wide: true }]} />
          </FormSheet>
        )}
      </PageHeader>
      <StatGrid items={[
        { label: "Snapshots", value: snaps.length, icon: History },
        { label: "Storage used", value: `${(mb / 1024).toFixed(1)} GB`, icon: Database },
        { label: "Auto-backup on", value: `${services.filter((s) => s.autoBackup).length}/${services.length}`, icon: RefreshCw, tone: "success" },
        { label: "Unprotected", value: services.filter((s) => !s.snapshots.length).length, icon: ShieldAlert, tone: "warning" },
      ]} />
      <SectionCard>
        <DataTable name="backups" view="cards" empty="No snapshots yet." columns={["Snapshot", "Server", "Created", "Size (MB)", "Type", "Actions"]} rows={snaps.map(({ s, snap }) => ({
          key: snap.id, tag: snap.trigger, search: `${snap.label} ${s.hostname}`, sort: [snap.label, s.hostname, snap.createdAt, snap.sizeMb, snap.trigger, ""],
          cells: [
            <b key="l" className="font-medium"><T>{snap.label}</T></b>, <Link key="h" href={`/servers/${s.id}`} className="text-primary hover:underline">{s.hostname}</Link>, dateTime(snap.createdAt), snap.sizeMb,
            <span key="t"><T>{snap.trigger === "auto" ? "Automatic" : "Manual"}</T></span>,
            <span key="a" className="flex gap-2">
              <ActionForm action={restoreSnapshot} hidden={{ id: s.id, snapshotId: snap.id }} submit="Restore" variant="ghost" small confirm={`Restore ${s.hostname} to “${snap.label}”? Newer data is lost.`} />
              <ActionForm action={deleteSnapshot} hidden={{ id: s.id, snapshotId: snap.id }} submit="Delete" variant="danger" small confirm={`Delete “${snap.label}”?`} />
            </span>,
          ],
        }))} />
      </SectionCard>
    </>
  );
}
