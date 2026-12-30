import { Skeleton } from "@/components/ui/skeleton";

export default function Loading() {
  return (
    <div className="space-y-5" role="status" aria-label="Loading" aria-busy="true">
      <Skeleton className="h-36 rounded-[2rem]" />
      <Skeleton className="h-28 rounded-3xl" />
      <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">{[0, 1, 2].map((i) => <Skeleton key={i} className="h-48 rounded-3xl" />)}</div>
    </div>
  );
}
