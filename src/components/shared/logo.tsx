import { cn } from "cn";

// Official MetroVPS artwork, shown as is. Intrinsic size 2531×339.
const size = { width: 2531, height: 339 };

/** Picks the right wordmark for the current theme. */
export function Logo({ className }: { className?: string }) {
  return (
    <>
      <img src="/logo-for-light.png" alt="MetroVPS" {...size} className={cn("h-auto dark:hidden", className)} />
      <img src="/logo-for-dark.png" alt="MetroVPS" {...size} className={cn("hidden h-auto dark:block", className)} />
    </>
  );
}

/** Cloud only, for tight spaces. */
export function LogoMark({ className }: { className?: string }) {
  return <img src="/logo-mark.png" alt="MetroVPS" width={512} height={512} className={className} />;
}
