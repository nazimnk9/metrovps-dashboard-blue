import { T } from "@/components/i18n";

/** Title row at the top of every console page. `children` holds the page actions. */
export function PageHeader({ title, description, children }: { title: string; description?: string; children?: React.ReactNode }) {
  return (
    <header className="mb-6 flex flex-wrap items-end justify-between gap-4">
      <div className="min-w-0 space-y-1">
        <h1 className="text-2xl font-bold tracking-tight text-balance break-words"><T>{title}</T></h1>
        {description && <p className="max-w-2xl text-sm text-muted-foreground"><T>{description}</T></p>}
      </div>
      {children && <div className="flex flex-wrap items-center gap-2">{children}</div>}
    </header>
  );
}
