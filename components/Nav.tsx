"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const LINKS = [
  { href: "/#market", label: "Market" },
  { href: "/#how", label: "How it works" },
  { href: "/compare", label: "Compare" },
  { href: "/watchlist", label: "Watchlist" },
];

export default function Nav() {
  const pathname = usePathname();
  return (
    <header className="fixed inset-x-0 top-0 z-50">
      <div className="glass">
        <div className="container-x flex h-16 items-center justify-between gap-4">
          <Link href="/" className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-teal text-teal-ink">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round">
                <path d="M4 18v-4M10 18V8M16 18v-7M22 18V5" />
              </svg>
            </span>
            <span className="font-display text-lg font-bold tracking-tight text-bright">
              Market<span className="text-teal">Mind</span>
            </span>
          </Link>

          <nav className="hidden md:flex items-center gap-8 text-[13.5px] font-medium text-soft">
            {LINKS.map((l) => (
              <Link key={l.href} href={l.href} className="transition-colors hover:text-bright">
                {l.label}
              </Link>
            ))}
          </nav>

          <div className="flex items-center gap-2.5">
            <Link href="/compare" className="btn btn-ghost-dark btn-sm hidden sm:inline-flex">
              Login
            </Link>
            <Link href="/compare" className="btn btn-teal btn-sm">
              Sign Up
            </Link>
          </div>
        </div>
      </div>
      {pathname === "/" && <div className="h-px bg-gradient-to-r from-transparent via-teal/30 to-transparent" />}
    </header>
  );
}
