import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { T } from "@/components/i18n";
import { ActionForm } from "@/components/shared/action-form";
import { CopyButton } from "@/components/shared/copy-button";
import { DetailList } from "@/components/shared/detail-list";
import { EmptyState } from "@/components/shared/empty-state";
import { PageHeader } from "@/components/shared/page-header";
import { PageTabs } from "@/components/shared/page-tabs";
import { Ring } from "@/components/shared/ring";
import { SectionCard } from "@/components/shared/section-card";
import { Status } from "@/components/shared/status";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { assignFirewall, destroyServer, rebuildServer, renameServer, resetRootPassword, resizeServer, setServerFlag } from "@/features/platform/actions";
import { cloneServer, mountImage, runScript, setBillingCycle, setCancellation, setServerNote } from "@/features/resources/actions";
import { setAutoBackup } from "@/features/services/actions";
import { PowerControls } from "@/features/services/power-controls";
import { Snapshots } from "@/features/services/snapshots";
import { UsageHistory } from "@/features/monitoring/history";
import { Terminal } from "@/features/services/terminal";
import { APPLICATIONS, date, money, PLANS, priceFor, SYSTEMS } from "@/lib/catalog";
import { CancelFlow } from "@/features/services/cancel";
import { canOfferRetention, discountOf, round2 } from "@/lib/policy";
import { loadAccount } from "@/server/account";

export const metadata: Metadata = { title: "Server details" };

export default async function Page({ params }: PageProps<"/servers/[id]">) {
  const { id } = await params;
  const { data } = await loadAccount();
  const s = data.services.find((x) => x.id === id);
  if (!s) notFound();
  const events = data.activity.filter((e) => e.href === `/servers/${s.id}`).slice(0, 8);
  const volumes = data.volumes.filter((v) => v.serviceId === s.id);
  const firewall = data.firewalls.find((f) => f.id === s.firewallId);
  const images = [...SYSTEMS.flatMap((o) => o.versions.map((v) => `${o.name} ${v}`)), ...APPLICATIONS];
  const quota = PLANS.find((p) => p.name === s.plan && p.processor === s.processor)?.bandwidth ?? 0;
  const traffic = s.trafficUsed ?? 0;
  const info = [["IP address", s.ip], ["Region", s.region], ["Processor", s.processor], ["Operating system", s.os], ["Plan", s.plan], ["Billing", `${money(s.price)} ${s.cycle}`], ["Next due", date(s.nextDue)], ["Server ID", s.id], ["Discount", s.reseller ? `Reseller ${Math.round(s.reseller.discount * 100)}%` : s.discount ? `${s.discount.code} · ${s.discount.percent * 100}%` : "—"], ["Traffic this month", `${traffic} of ${quota} GB (sample)`]];
  const hidden = { id: s.id };
  const scripts = data.resources.filter((r) => r.kind === "scripts" && r.status === "active");

  return (
    <>
      <PageHeader title={s.hostname} description={`${s.plan} · ${s.ip} · ${s.region} · ${s.os}`}>
        <Status value={s.suspended ? "suspended" : s.status} />
        {s.locked && <Status value="locked" />}
        {s.rescue && <Status value="rescue" />}
        <Button asChild variant="outline"><Link href="/servers"><ArrowLeft /><T>Servers</T></Link></Button>
      </PageHeader>

      <PageTabs tabs={[
        { label: "Overview", content: (
          <div className="grid items-start gap-5 xl:grid-cols-12">
            {/* Control deck: live load and power, above everything else. */}
            <div className="flex animate-rise flex-wrap items-center justify-between gap-6 rounded-3xl border bg-card p-6 shadow-soft xl:col-span-12">
              <div className="flex flex-wrap gap-6 sm:gap-10">
                {([["CPU", s.cpu.at(-1) ?? 0], ["Memory", s.ramUsed], ["Disk", s.diskUsed], ["Traffic", quota ? Math.min(100, Math.round((traffic / quota) * 100)) : 0]] as const).map(([label, value]) => <Ring key={label} label={label} value={value} />)}
              </div>
              <div className="space-y-3">
                <p className="eyebrow"><T>Power</T></p>
                <PowerControls service={s} />
              </div>
            </div>
            <SectionCard className="xl:col-span-12" title="Usage history" description="Sample data"><UsageHistory seed={s.id} cpu={s.cpu.at(-1) ?? 0} ram={s.ramUsed} traffic={quota ? Math.min(100, Math.round((traffic / quota) * 100)) : 0} /></SectionCard>
            <SectionCard className="xl:col-span-8" title="Details"><DetailList items={info.map(([k, v]) => [k!, v] as const)} className="sm:grid-cols-2" /></SectionCard>
            <SectionCard className="xl:col-span-4" title="Recent activity">
              {events.length ? (
                <ol className="ml-2 space-y-5 border-l-4 border-primary/20">{events.map((e) => <li key={e.id} className="relative pl-5 text-sm before:absolute before:top-1 before:-left-[10px] before:size-4 before:rounded-full before:border-4 before:border-primary before:bg-card"><b className="block font-medium">{e.action}</b><span className="text-xs break-words text-muted-foreground">{e.detail}</span></li>)}</ol>
              ) : <EmptyState><T>No changes recorded yet.</T></EmptyState>}
            </SectionCard>
          </div>
        ) },
        { label: "Console", content: (
          <div className="grid items-start gap-5 xl:grid-cols-12">
            <SectionCard className="xl:col-span-8" title="Web console" description="Simulated shell for the demo. It does not connect to a real machine."><Terminal hostname={s.hostname} ip={s.ip} os={s.os} running={s.status === "running"} /></SectionCard>
            <SectionCard className="xl:col-span-4" title="Access">
              <p className="mb-2 text-sm font-medium"><T>SSH command</T></p>
              <div className="flex gap-2"><Input readOnly value={`ssh root@${s.ip}`} aria-label="SSH command" className="font-mono" /><CopyButton value={`ssh root@${s.ip}`} /></div>
              <p className="mb-3 mt-6 text-sm text-muted-foreground"><T>Forgot the root password? Create a new one. It is shown once.</T></p>
              <ActionForm action={resetRootPassword} hidden={hidden} submit="Reset root password" variant="ghost" confirm={`Reset the root password of ${s.hostname}? The old one stops working.`} />
            </SectionCard>
          </div>
        ) },
        { label: "Backups", content: (
          <div className="grid items-start gap-5 xl:grid-cols-12">
            <Snapshots service={s} />
            <SectionCard className="xl:col-span-4" title="Automatic backup">
              <ActionForm key={String(s.autoBackup)} action={setAutoBackup} hidden={hidden} submit="Save" fields={[{ name: "enabled", type: "toggle", label: "Daily snapshot", checked: s.autoBackup }]} />
            </SectionCard>
          </div>
        ) },
        { label: "Networking & storage", content: (
          <div className="grid items-start gap-5 xl:grid-cols-2">
            <SectionCard title="Firewall" description={firewall ? `${firewall.rules.length} rules applied` : "No firewall: all traffic is allowed"} actions={<Button asChild variant="outline" size="sm"><Link href="/firewalls"><T>Manage firewalls</T></Link></Button>}>
              <ActionForm key={s.firewallId ?? "none"} action={assignFirewall} hidden={hidden} submit="Apply"
                fields={[{ name: "firewallId", type: "select", label: "Firewall", value: s.firewallId ?? "", options: [{ value: "", label: "None" }, ...data.firewalls.map((f) => ({ value: f.id, label: f.name }))], wide: true }]} />
            </SectionCard>
            <SectionCard title="Attached volumes" actions={<Button asChild variant="outline" size="sm"><Link href="/volumes"><T>Manage volumes</T></Link></Button>}>
              {volumes.length ? <DetailList items={volumes.map((v) => [v.name, `${v.sizeGb} GB`] as const)} /> : <EmptyState><T>No volumes attached.</T></EmptyState>}
            </SectionCard>
          </div>
        ) },
        { label: "Settings", content: (
          <div className="grid items-start gap-5 xl:grid-cols-2">
            <SectionCard title="Name and tags">
              <ActionForm action={renameServer} hidden={hidden} submit="Save" fields={[{ name: "hostname", label: "Hostname", value: s.hostname, wide: true }, { name: "tags", label: "Tags", value: s.tags?.join(", "), placeholder: "production, web", hint: "Comma separated", wide: true }]} />
            </SectionCard>
            <SectionCard title="Resize" description="The price difference for the rest of the paid period is charged or credited.">
              <ActionForm key={s.plan} action={resizeServer} hidden={hidden} submit="Resize server" confirm="The server restarts to apply the new plan."
                fields={[{ name: "planId", type: "select", label: "New plan", value: PLANS.find((p) => p.name === s.plan && p.processor === s.processor)?.id, wide: true,
                  options: PLANS.filter((p) => p.processor === s.processor).map((p) => ({ value: p.id, label: `${p.name} — ${p.cpu} vCPU, ${p.ram} GB, ${money(round2(priceFor(p, s.cycle) * (1 - discountOf(s))))}` })) }]} />
            </SectionCard>
            <SectionCard title="Notes" description="Only visible to your account">
              <ActionForm key={s.note ?? ""} action={setServerNote} hidden={hidden} submit="Save note" fields={[{ name: "note", type: "textarea", label: "Note", value: s.note, rows: 4 }]} />
            </SectionCard>
            <SectionCard title="ISO / custom image" description={s.iso ? "An image is mounted" : "Nothing mounted"} actions={<Button asChild variant="outline" size="sm"><Link href="/cloud/images"><T>Manage images</T></Link></Button>}>
              <ActionForm key={s.iso ?? "none"} action={mountImage} hidden={hidden} submit="Apply" fields={[{ name: "imageId", type: "select", label: "Image", value: s.iso ?? "", wide: true, options: [{ value: "", label: "None" }, ...data.resources.filter((r) => r.kind === "images").map((r) => ({ value: r.id, label: r.name }))] }]} />
            </SectionCard>
            <SectionCard title="Startup script" description={scripts.length ? "Run a saved script on this server" : "No active scripts saved"} actions={<Button asChild variant="outline" size="sm"><Link href="/cloud/scripts"><T>Manage scripts</T></Link></Button>}>
              {scripts.length > 0 && <ActionForm action={runScript} hidden={hidden} submit="Run script" confirm={`Run the script on ${s.hostname}?`} fields={[{ name: "scriptId", type: "select", label: "Script", wide: true, options: scripts.map((r) => ({ value: r.id, label: r.name })) }]} />}
            </SectionCard>
            <SectionCard title="Cancellation" description={s.cancelAtEnd ? `Scheduled for ${date(s.nextDue)}` : "Keep the server until the paid period ends"}>
              {s.cancelAtEnd
                ? <ActionForm key="keep" action={setCancellation} hidden={{ ...hidden, cancel: "false" }} submit="Keep this server" />
                : <CancelFlow id={s.id} offer={canOfferRetention(data.retentionUsed, s)} />}
            </SectionCard>
            <SectionCard title="Billing cycle">
              <ActionForm key={s.cycle} action={setBillingCycle} hidden={hidden} submit="Change cycle" fields={[{ name: "cycle", type: "select", label: "Cycle", value: s.cycle, wide: true, options: (["hourly", "monthly", "yearly"] as const).map((c) => ({ value: c, label: c })) }]} />
            </SectionCard>
            <SectionCard title="Clone server" description="New server with the same plan, region and image">
              <ActionForm action={cloneServer} hidden={hidden} submit="Clone" reset confirm="A new server is created and invoiced." fields={[{ name: "hostname", label: "New hostname", placeholder: "copy.example.com", wide: true }]} />
            </SectionCard>
            <SectionCard title="Rebuild" description="Reinstall the operating system. All data on the disk is erased.">
              <ActionForm action={rebuildServer} hidden={hidden} submit="Rebuild" variant="danger" confirm={`Erase ${s.hostname} and install the chosen image?`}
                fields={[{ name: "os", type: "select", label: "Image", options: images, value: images.includes(s.os) ? s.os : undefined, wide: true }]} />
            </SectionCard>
            <SectionCard title="Protection and recovery">
              <div className="flex flex-wrap gap-3">
                <ActionForm key={`l${s.locked}`} action={setServerFlag} hidden={{ ...hidden, flag: "locked", on: String(!s.locked) }} submit={s.locked ? "Unlock server" : "Lock server"} variant="ghost" />
                <ActionForm key={`r${s.rescue}`} action={setServerFlag} hidden={{ ...hidden, flag: "rescue", on: String(!s.rescue) }} submit={s.rescue ? "Leave rescue mode" : "Boot rescue mode"} variant="ghost" />
              </div>
              <p className="mt-3 text-xs text-muted-foreground"><T>A locked server cannot be stopped, rebuilt or destroyed.</T></p>
            </SectionCard>
            <SectionCard className="border-2 border-dashed border-destructive/50 xl:col-span-2" title="Destroy server" description="Permanent. The server, its IP address and snapshots are removed.">
              <ActionForm action={destroyServer} hidden={hidden} submit="Destroy server" variant="danger" confirm="This cannot be undone."
                fields={[{ name: "confirmName", label: `Type ${s.hostname} to confirm`, wide: true }]} />
            </SectionCard>
          </div>
        ) },
      ]} />
    </>
  );
}
