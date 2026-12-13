"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Suspense } from "react";

import { ApprovalsCount } from "@/components/approvals-count";

const links = [
  { href: "/", label: "Wallet" },
  { href: "/send", label: "Send" },
  { href: "/transfers", label: "History" },
  { href: "/contacts", label: "Contacts" },
  { href: "/assistant", label: "Assistant" },
  { href: "/agent", label: "Agent" },
  { href: "/help", label: "Help" },
];

// The header links, with the current screen marked. The path is URL data, so it is read inside <Suspense>;
// until then the links show without the mark.
export function NavLinks() {
  return (
    <Suspense fallback={<Links pathname={null} />}>
      <CurrentLinks />
    </Suspense>
  );
}

function CurrentLinks() {
  return <Links pathname={usePathname()} />;
}

function Links({ pathname }: { pathname: string | null }) {
  return (
    <>
      {links.map((link) => {
        const current = pathname !== null && (link.href === "/" ? pathname === "/" : pathname.startsWith(link.href));
        return (
          <Link
            key={link.href}
            href={link.href}
            aria-current={current ? "page" : undefined}
            className={`rounded-md px-2.5 py-1.5 text-sm whitespace-nowrap transition-colors ${
              current ? "bg-slate-100 font-medium text-slate-900" : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
            }`}
          >
            {link.label}
            {link.href === "/agent" && pathname !== null && <ApprovalsCount />}
          </Link>
        );
      })}
    </>
  );
}
