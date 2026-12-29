import Link from "next/link";
import { T } from "@/components/i18n";
import { Logo } from "@/components/shared/logo";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <main className="grid min-h-svh place-items-center px-4 text-center">
      <div className="max-w-md">
        <Logo className="mx-auto w-40" />
        <h1 className="mt-8 text-7xl font-bold leading-tight text-primary">404</h1>
        <p className="font-medium"><T>Page not found</T></p>
        <p className="mt-1 text-sm text-muted-foreground"><T>The page you are looking for moved, or it never existed.</T></p>
        <div className="mt-6 flex flex-wrap justify-center gap-2">
          <Button asChild><Link href="/overview"><T>Back to dashboard</T></Link></Button>
          <Button asChild variant="outline"><Link href="/support/new"><T>Contact support</T></Link></Button>
        </div>
      </div>
    </main>
  );
}
