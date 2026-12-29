import { T } from "@/components/i18n";
import { ThemeToggle } from "@/components/layout/preferences";
import { Logo } from "@/components/shared/logo";
import { Showcase } from "@/features/auth/showcase";

/** Split sign-in layout: the form on the left, the brand showcase on the right. */
export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <main className="grid min-h-svh lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]">
      <section className="flex flex-col px-4 py-6 sm:px-6">
        <div className="flex justify-end"><ThemeToggle /></div>
        <div className="mx-auto flex w-full max-w-sm flex-1 flex-col justify-center gap-6 py-8">
          <Logo className="mx-auto w-44" />
          {children}
        </div>
        <p className="flex flex-wrap justify-center gap-x-4 gap-y-1 text-xs text-muted-foreground">
          <span>© {new Date().getFullYear()} MetroVPS</span>
          <a className="hover:text-foreground" href="https://metrovps.com/legal/privacy-policy" target="_blank" rel="noreferrer"><T>Privacy</T></a>
          <a className="hover:text-foreground" href="https://metrovps.com/legal/terms-of-service" target="_blank" rel="noreferrer"><T>Terms</T></a>
        </p>
      </section>
      <Showcase />
    </main>
  );
}
