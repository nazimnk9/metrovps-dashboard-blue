import { cn } from "cn";
import { T } from "@/components/i18n";

/** Label / value pairs, one per row. */
export function DetailList({ items, className }: { items: (readonly [label: string, value: React.ReactNode, valueClassName?: string])[]; className?: string }) {
  return (
    <dl className={cn("grid gap-x-8 text-sm", className)}>
      {items.map(([label, value, valueClassName]) => (
        <div key={label} className="flex items-start justify-between gap-4 border-b py-2.5 last:border-0">
          <dt className="shrink-0 text-muted-foreground"><T>{label}</T></dt>
          <dd className={cn("min-w-0 text-right font-medium break-words", valueClassName)}>{value}</dd>
        </div>
      ))}
    </dl>
  );
}
