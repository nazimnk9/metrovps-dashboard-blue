import Link from "next/link";
import { T } from "@/components/i18n";
import { Logo } from "@/components/shared/logo";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <main className="grid min-h-svh place-items-center px-4 text-center">
      <div className="max-w-lg">
        <Logo className="mx-auto w-44" />
        <svg aria-hidden viewBox="0 0 320 70" className="mx-auto mt-10 w-full max-w-sm text-primary">
          <path d="M10 35H120" stroke="currentColor" strokeWidth="9" strokeLinecap="round" />
          <path d="M200 35H310" stroke="currentColor" strokeWidth="9" strokeLinecap="round" strokeDasharray="6 16" opacity="0.4" />
          {[20, 70, 120].map((x) => <circle key={x} cx={x} cy="35" r="10" className="fill-card" stroke="currentColor" strokeWidth="5" />)}
          <path d="M150 20l24 30M174 20l-24 30" stroke="var(--destructive)" strokeWidth="6" strokeLinecap="round" />
        </svg>
        <h1 className="mt-4 font-mono text-7xl font-bold leading-tight">404</h1>
        <p className="font-bold"><T>Page not found</T></p>
        <p className="mt-1 text-sm text-muted-foreground"><T>The page you are looking for moved, or it never existed.</T></p>
        <div className="mt-6 flex flex-wrap justify-center gap-2">
          <Button asChild><Link href="/overview"><T>Back to dashboard</T></Link></Button>
          <Button asChild variant="outline"><Link href="/support/new"><T>Contact support</T></Link></Button>
        </div>
      </div>
    </main>
  );
}
