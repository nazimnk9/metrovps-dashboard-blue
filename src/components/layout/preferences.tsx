import { Moon, Sun } from "lucide-react";
import { Button } from "@/components/ui/button";
import { toggleLang, toggleTheme } from "@/features/settings/actions";

export function ThemeToggle({ className }: { className?: string }) {
  return (
    <form action={toggleTheme} className={className}>
      <Button type="submit" variant="ghost" size="icon" className="rounded-full" aria-label="Toggle light or dark theme" title="Toggle theme">
        <Moon className="dark:hidden" />
        <Sun className="hidden dark:block" />
      </Button>
    </form>
  );
}

/** Each label is written in the language it switches to. */
export function LangToggle({ lang }: { lang: "en" | "bn" }) {
  return (
    <form action={toggleLang}>
      <Button type="submit" variant="ghost" size="icon" className="rounded-full text-xs font-bold" lang={lang === "bn" ? "en" : "bn"} aria-label={lang === "bn" ? "Switch to English" : "বাংলায় দেখুন"}>
        {lang === "bn" ? "EN" : "বাং"}
      </Button>
    </form>
  );
}
