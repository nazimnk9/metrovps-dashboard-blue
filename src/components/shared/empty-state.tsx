export function EmptyState({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex flex-col items-center gap-3 rounded-3xl border-2 border-dashed px-4 py-9 text-center text-sm text-muted-foreground">
      <svg aria-hidden viewBox="0 0 120 24" className="h-6 w-28 text-primary">
        <path d="M4 12H116" stroke="currentColor" strokeWidth="4" strokeLinecap="round" strokeDasharray="10 10" className="animate-flow" />
        <circle cx="60" cy="12" r="8" className="fill-card" stroke="currentColor" strokeWidth="4" />
      </svg>
      <p>{children}</p>
    </div>
  );
}
