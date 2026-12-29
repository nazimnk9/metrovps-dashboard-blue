import { cn } from "cn";

/** An amount in Bangladeshi taka. */
export function Taka({ value, className }: { value: number; className?: string }) {
  return <span className={cn("whitespace-nowrap tabular-nums", className)}>৳{value.toLocaleString("en-US", { maximumFractionDigits: 2 })}</span>;
}
