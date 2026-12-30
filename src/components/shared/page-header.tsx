import { T, Title } from "@/components/i18n";
import { StationTag } from "./station-tag";

/** Station sign at the top of every console page. `children` holds the page actions. */
export function PageHeader({ title, description, children }: { title: string; description?: string; children?: React.ReactNode }) {
  return (
    <header className="relative mb-6 animate-rise overflow-hidden rounded-[2rem] border bg-card shadow-soft">
      <div aria-hidden className="pointer-events-none absolute inset-0 bg-[radial-gradient(120%_140%_at_100%_0%,color-mix(in_oklab,var(--primary)_14%,transparent),transparent_60%)]" />
      <div className="relative flex flex-wrap items-center justify-between gap-x-5 gap-y-3 px-5 py-4 sm:px-6">
        {/* Title and subtitle share a line from tablet width up; one that does not fit wraps below instead of being cut. */}
        <div className="flex min-w-0 flex-1 flex-wrap items-center gap-x-3 gap-y-1">
          <StationTag />
          <h1 className="shrink-0 text-xl font-bold tracking-tight sm:text-2xl"><Title>{title}</Title></h1>
          {description && <p className="min-w-0 text-sm text-muted-foreground max-md:basis-full md:border-l-2 md:border-input md:pl-3"><T>{description}</T></p>}
        </div>
        {children && <div className="flex flex-wrap items-center gap-2">{children}</div>}
      </div>
      <div aria-hidden className="relative h-1.5 bg-primary" />
    </header>
  );
}
