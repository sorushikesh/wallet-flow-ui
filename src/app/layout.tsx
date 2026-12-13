import type { Metadata } from "next";
import { IBM_Plex_Mono, IBM_Plex_Sans } from "next/font/google";
import Link from "next/link";

import { NavLinks } from "@/components/nav-links";
import { MOCKS_ON } from "@/lib/ai-api";
import "./globals.css";

const plexSans = IBM_Plex_Sans({ subsets: ["latin"], weight: ["400", "500", "600"], variable: "--font-plex-sans", display: "swap" });
const plexMono = IBM_Plex_Mono({ subsets: ["latin"], weight: ["400", "500"], variable: "--font-plex-mono", display: "swap" });

export const metadata: Metadata = {
  title: "Wallet flow",
  description: "A small crypto wallet on a sandbox: balances, transfers, fees and contacts",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${plexSans.variable} ${plexMono.variable}`}>
      <body className="min-h-screen">
        <header className="sticky top-0 z-10 border-b border-slate-200 bg-white/90 backdrop-blur">
          <nav className="mx-auto flex max-w-5xl items-center gap-1 overflow-x-auto px-6 py-3">
            <Link href="/" className="mr-4 flex items-center gap-2 font-semibold whitespace-nowrap">
              <span aria-hidden className="grid h-6 w-6 place-items-center rounded-md bg-slate-900 font-mono text-xs text-white">
                wf
              </span>
              Wallet flow
            </Link>
            <NavLinks />
            <span className="ml-auto shrink-0 rounded bg-amber-100 px-2 py-0.5 text-xs whitespace-nowrap text-amber-800">
              Sandbox · made-up data
            </span>
          </nav>
          {MOCKS_ON && (
            <div className="border-t border-amber-200 bg-amber-50 px-6 py-1.5 text-center text-xs text-amber-800" data-testid="mock-bar">
              Mock AI data: nothing here comes from a model, and approving in mock mode sends nothing.
            </div>
          )}
        </header>
        <main className="mx-auto max-w-5xl px-6 py-10">{children}</main>
      </body>
    </html>
  );
}
