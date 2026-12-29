import type { Metadata } from "next";
import { PlusCircle } from "lucide-react";
import { T } from "@/components/i18n";
import { ActionForm } from "@/components/shared/action-form";
import { EmptyState } from "@/components/shared/empty-state";
import { FormSheet } from "@/components/shared/form-sheet";
import { PageHeader } from "@/components/shared/page-header";
import { SectionCard } from "@/components/shared/section-card";
import { Status } from "@/components/shared/status";
import { addFirewallRule, createFirewall, deleteFirewall, removeFirewallRule } from "@/features/platform/actions";
import { applyFirewallPreset, cloneFirewall } from "@/features/resources/actions";
import { FIREWALL_PRESETS } from "@/lib/presets";
import { loadAccount } from "@/server/account";

export const metadata: Metadata = { title: "Firewalls" };

export default async function Page() {
  const { firewalls, services } = (await loadAccount()).data;
  return (
    <>
      <PageHeader title="Firewalls" description="Rule sets you can apply to any server from its Networking tab.">
        <FormSheet label="Create firewall" icon={<PlusCircle />}><ActionForm action={createFirewall} submit="Create" reset fields={[{ name: "name", label: "Name", placeholder: "web-servers", wide: true }]} /></FormSheet>
      </PageHeader>
      {!firewalls.length && <EmptyState><T>No firewalls yet.</T></EmptyState>}
      <div className="space-y-4">
        {firewalls.map((fw) => {
          const used = services.filter((s) => s.firewallId === fw.id);
          return (
            <SectionCard key={fw.id} title={fw.name} description={used.length ? `Applied to ${used.map((s) => s.hostname).join(", ")}` : "Not applied to any server"}
              actions={<>
                <FormSheet label="Add rule" small icon={<PlusCircle />} title={`Add rule to ${fw.name}`}>
                  <ActionForm action={addFirewallRule} hidden={{ id: fw.id }} submit="Add rule" reset fields={[
                    { name: "direction", type: "select", label: "Direction", options: [{ value: "in", label: "Inbound" }, { value: "out", label: "Outbound" }] },
                    { name: "protocol", type: "select", label: "Protocol", options: ["tcp", "udp", "icmp"] },
                    { name: "port", label: "Port", value: "443", hint: "any, 22, 80,443 or 1000-2000" },
                    { name: "action", type: "select", label: "Action", options: ["allow", "deny"] },
                    { name: "source", label: "Source / destination", value: "0.0.0.0/0", wide: true },
                  ]} />
                </FormSheet>
                <FormSheet label="Presets" small variant="ghost" title={`Add preset rules to ${fw.name}`}>
                  <ActionForm action={applyFirewallPreset} hidden={{ id: fw.id }} submit="Add rules" fields={[{ name: "preset", type: "select", label: "Preset", options: Object.keys(FIREWALL_PRESETS), wide: true }]} />
                </FormSheet>
                <ActionForm action={cloneFirewall} hidden={{ id: fw.id }} submit="Duplicate" variant="ghost" small />
                <ActionForm action={deleteFirewall} hidden={{ id: fw.id }} submit="Delete" variant="danger" small confirm={`Delete ${fw.name}?`} />
              </>}>
              {fw.rules.length ? (
                <ul className="divide-y rounded-md border">
                  {fw.rules.map((r) => (
                    <li key={r.id} className="flex flex-wrap items-center gap-3 px-3 py-2 text-sm">
                      <Status value={r.action} />
                      <b className="w-20 font-medium"><T>{r.direction === "in" ? "Inbound" : "Outbound"}</T></b>
                      <span className="font-mono text-xs uppercase">{r.protocol}</span>
                      <span className="font-mono text-xs"><T>port</T> {r.port}</span>
                      <span className="mr-auto font-mono text-xs break-all text-muted-foreground">{r.source}</span>
                      <ActionForm action={removeFirewallRule} hidden={{ id: fw.id, ruleId: r.id }} submit="Remove" variant="ghost" small />
                    </li>
                  ))}
                </ul>
              ) : <EmptyState><T>No rules yet.</T></EmptyState>}
            </SectionCard>
          );
        })}
      </div>
    </>
  );
}
