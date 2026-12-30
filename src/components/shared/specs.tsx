import { ArrowDownUp, Cpu, HardDrive, MemoryStick } from "lucide-react";
import { cn } from "cn";
import { T } from "@/components/i18n";
import type { Plan } from "@/lib/catalog";

/** Plan resources as a compact list. */
export function Specs({ plan, disk, className }: { plan: Plan; disk: string; className?: string }) {
  const items = [["CPU", `${plan.cpu} vCPU`, Cpu], ["RAM", `${plan.ram} GB`, MemoryStick], ["Storage", `${plan.disk} GB ${disk}`, HardDrive], ["Traffic", `${plan.bandwidth} GB`, ArrowDownUp]] as const;
  return (
    <span className={cn("grid grid-cols-2 gap-2", className)}>
      {items.map(([label, value, Icon]) => (
        <span key={label} className="flex items-center gap-2 text-sm">
          <Icon aria-hidden className="size-4 shrink-0 text-muted-foreground" />
          <span className="min-w-0 leading-tight"><span className="sr-only"><T>{label}</T>: </span>{value}</span>
        </span>
      ))}
    </span>
  );
}
