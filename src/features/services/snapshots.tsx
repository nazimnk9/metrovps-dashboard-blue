import { History } from "lucide-react";
import { T } from "@/components/i18n";
import { ActionForm } from "@/components/shared/action-form";
import { EmptyState } from "@/components/shared/empty-state";
import { Paged } from "@/components/shared/paged";
import { SectionCard } from "@/components/shared/section-card";
import { Badge } from "@/components/ui/badge";
import { dateTime, SNAPSHOT_LIMIT } from "@/lib/catalog";
import type { Service } from "@/lib/types";
import { createSnapshot, deleteSnapshot, restoreSnapshot } from "./actions";

const size = (mb: number) => (mb >= 1024 ? `${(mb / 1024).toFixed(1)} GB` : `${mb} MB`);

export function Snapshots({ service }: { service: Service }) {
  const used = service.snapshots.length;
  return (
    <SectionCard title="Snapshots" description={`${used} of ${SNAPSHOT_LIMIT} used · restore a copy of the disk to roll this server back`} className="xl:col-span-8">
      {used ? (
        <Paged className="tile-list">
          {service.snapshots.map((snap) => (
            <li key={snap.id} className="flex flex-wrap items-center gap-3">
              <span className="grid size-9 shrink-0 place-items-center rounded-full bg-accent text-primary"><History className="size-4" /></span>
              <span className="min-w-0 flex-1">
                <span className="flex flex-wrap items-center gap-2 text-sm font-medium"><T>{snap.label}</T><Badge variant="secondary" className="capitalize"><T>{snap.trigger}</T></Badge></span>
                <span className="block text-xs text-muted-foreground">{dateTime(snap.createdAt)} · {size(snap.sizeMb)}</span>
              </span>
              <span className="flex shrink-0 gap-2 max-sm:w-full max-sm:justify-end">
                <ActionForm action={restoreSnapshot} hidden={{ id: service.id, snapshotId: snap.id }} submit="Restore" variant="ghost" small
                  confirm={`Restore ${service.hostname} to “${snap.label}”? Anything written since that snapshot is lost.`} />
                <ActionForm action={deleteSnapshot} hidden={{ id: service.id, snapshotId: snap.id }} submit="Delete" variant="danger" small
                  confirm={`Delete the snapshot “${snap.label}”? This cannot be undone.`} />
              </span>
            </li>
          ))}
        </Paged>
      ) : <EmptyState><T>No snapshots yet. Create one before an upgrade so you can roll back.</T></EmptyState>}
      <div className="mt-4 border-t pt-4">
        {used >= SNAPSHOT_LIMIT ? (
          <p className="text-sm text-muted-foreground"><T>Snapshot limit reached. Delete an old snapshot to free a slot.</T></p>
        ) : (
          <ActionForm action={createSnapshot} hidden={{ id: service.id }} submit="Create Snapshot" reset
            fields={[{ name: "label", label: "Snapshot name", placeholder: "Before upgrade", hint: "A short note so you know what this copy is for.", wide: true }]} />
        )}
      </div>
    </SectionCard>
  );
}
