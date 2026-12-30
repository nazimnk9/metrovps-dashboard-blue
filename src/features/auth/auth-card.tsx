import { T, Title } from "@/components/i18n";

/** The sign-in forms are printed on a ticket. */
export function AuthCard({ title, description, children }: { title: string; description: string; children: React.ReactNode }) {
  return (
    <div className="animate-rise overflow-hidden rounded-[2rem] border bg-card shadow-lift">
      <div aria-hidden className="grid h-2 grid-cols-4">
        <span className="bg-brand" /><span className="bg-brand/75" /><span className="bg-brand-sky" /><span className="bg-brand-sky/60" />
      </div>
      <div className="space-y-1.5 px-6 pt-6 pb-5">
        <h1 className="text-2xl font-bold tracking-tight"><Title>{title}</Title></h1>
        <p className="text-sm text-muted-foreground"><T>{description}</T></p>
      </div>
      <div className="perforation p-6">{children}</div>
    </div>
  );
}
