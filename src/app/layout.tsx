import type { Metadata, Viewport } from "next";
import { Hind_Siliguri, JetBrains_Mono, Manrope, Space_Grotesk } from "next/font/google";
import { cookies, headers } from "next/headers";
import { LangProvider } from "@/components/i18n";
import { NonceProvider } from "@/components/shared/nonce";
import "./globals.css";

const body = Manrope({ subsets: ["latin"], variable: "--font-body", display: "swap" });
const display = Space_Grotesk({ subsets: ["latin"], variable: "--font-display-face", display: "swap" });
const code = JetBrains_Mono({ subsets: ["latin"], variable: "--font-code", display: "swap" });
// Bangla text and the taka sign.
const bengali = Hind_Siliguri({ subsets: ["bengali"], weight: ["400", "500", "600", "700"], variable: "--font-bengali", display: "swap" });

export const metadata: Metadata = {
  title: { default: "MetroVPS Console", template: "%s · MetroVPS" },
  description: "MetroVPS customer console — deploy cloud servers, manage domains, DNS, billing and support in one place.",
  robots: { index: false, follow: false },
  icons: { icon: "/logo-mark.png" },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f5faff" },
    { media: "(prefers-color-scheme: dark)", color: "#071a38" },
  ],
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  // Reading headers forces dynamic rendering, so each response gets its own CSP nonce.
  const nonce = (await headers()).get("x-nonce") ?? undefined;
  const jar = await cookies();
  const dark = jar.get("theme")?.value === "dark";
  const lang = jar.get("lang")?.value === "bn" ? "bn" : "en";
  return (
    <html lang={lang} className={`${body.variable} ${display.variable} ${code.variable} ${bengali.variable} ${dark ? "dark" : ""}`}>
      <body className="min-h-svh font-sans">
        <NonceProvider nonce={nonce}>
          <LangProvider lang={lang}>{children}</LangProvider>
        </NonceProvider>
      </body>
    </html>
  );
}
