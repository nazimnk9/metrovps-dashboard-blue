import { cn } from "cn";
import { T } from "@/components/i18n";

/** Label / value pairs joined by a dotted leader, like a printed timetable. */
export function DetailList({ items, className }: { items: (readonly [label: string, value: React.ReactNode, valueClassName?: string])[]; className?: string }) {
  return (
    <dl className={cn("grid gap-x-10 text-sm", className)}>
      {items.map(([label, value, valueClassName]) => (
        <div key={label} className="flex items-baseline gap-2 py-2">
          <dt className="shrink-0 text-muted-foreground"><T>{label}</T></dt>
          <span aria-hidden className="min-w-4 flex-1 border-b-2 border-dotted" />
          <dd className={cn("min-w-0 text-right font-semibold break-words", valueClassName)}>{value}</dd>
        </div>
      ))}
    </dl>
  );
}
