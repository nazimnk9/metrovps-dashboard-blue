import Link from "next/link";
import { T } from "@/components/i18n";
import { ActionForm } from "@/components/shared/action-form";
import type { Service } from "@/lib/types";
import { power } from "./actions";

export function PowerControls({ service }: { service: Service }) {
  if (service.suspended) {
    return (
      <p className="text-sm text-destructive">
        <T>This server is suspended for an overdue invoice.</T> <Link href="/billing" className="font-medium underline"><T>Pay now</T></Link>
      </p>
    );
  }
  return (
    <div className="flex flex-wrap items-start gap-2">
      {service.status === "stopped" ? (
        <ActionForm key="start" action={power} hidden={{ id: service.id, action: "start" }} submit="Start" />
      ) : (
        <>
          <ActionForm key="reboot" action={power} hidden={{ id: service.id, action: "reboot" }} submit="Reboot" variant="ghost" />
          <ActionForm key="stop" action={power} hidden={{ id: service.id, action: "stop" }} submit="Stop" variant="danger" confirm={`Stop ${service.hostname}? Sites on it go offline until you start it again.`} />
        </>
      )}
    </div>
  );
}
