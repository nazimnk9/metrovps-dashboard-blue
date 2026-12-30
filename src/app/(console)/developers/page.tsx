import type { Metadata } from "next";
import { PlusCircle } from "lucide-react";
import { T } from "@/components/i18n";
import { ActionForm } from "@/components/shared/action-form";
import { EmptyState } from "@/components/shared/empty-state";
import { FormSheet } from "@/components/shared/form-sheet";
import { Paged } from "@/components/shared/paged";
import { PageHeader } from "@/components/shared/page-header";
import { SectionCard } from "@/components/shared/section-card";
import { addWebhook, createToken, removeWebhook, revokeToken } from "@/features/platform/actions";
import { date, WEBHOOK_EVENTS } from "@/lib/catalog";
import { loadAccount } from "@/server/account";

export const metadata: Metadata = { title: "API & Webhooks" };

const row = "flex flex-wrap items-center gap-3";

export default async function Page() {
  const { tokens, webhooks } = (await loadAccount()).data;
  return (
    <>
      <PageHeader title="API and webhooks" description="Personal access tokens and event notifications. Demo entries do not grant real API access." />
      <div className="grid items-start gap-4 lg:grid-cols-2">
        <SectionCard title="Access tokens" actions={<FormSheet label="New token" small icon={<PlusCircle />} keepOpen><ActionForm action={createToken} submit="Create token" reset fields={[{ name: "name", label: "Name", placeholder: "CI pipeline", wide: true }, { name: "scope", type: "select", label: "Scope", options: ["Read only", "Read and write"], wide: true }]} /></FormSheet>}>
          {tokens.length ? <Paged className="tile-list">{tokens.map((t) => (
            <li key={t.id} className={row}><span className="mr-auto min-w-0"><b className="block font-medium">{t.name}</b><span className="font-mono text-xs text-muted-foreground">{t.preview} · {t.scope} · {date(t.created)}</span></span><ActionForm action={revokeToken} hidden={{ id: t.id }} submit="Revoke" variant="danger" small confirm={`Revoke ${t.name}?`} /></li>
          ))}</Paged> : <EmptyState><T>No tokens yet.</T></EmptyState>}
        </SectionCard>
        <SectionCard title="Webhooks" actions={<FormSheet label="Add webhook" small icon={<PlusCircle />}><ActionForm action={addWebhook} submit="Save webhook" reset fields={[{ name: "url", label: "Endpoint URL", placeholder: "https://example.com/hooks", wide: true }, { name: "event", type: "select", label: "Event", options: WEBHOOK_EVENTS, wide: true }]} /></FormSheet>}>
          {webhooks.length ? <Paged className="tile-list">{webhooks.map((w) => (
            <li key={w.id} className={row}><span className="mr-auto min-w-0"><b className="block font-medium break-all">{w.url}</b><span className="font-mono text-xs text-muted-foreground">{w.event}</span></span><ActionForm action={removeWebhook} hidden={{ id: w.id }} submit="Remove" variant="ghost" small /></li>
          ))}</Paged> : <EmptyState><T>No webhooks yet.</T></EmptyState>}
        </SectionCard>
      </div>
    </>
  );
}
