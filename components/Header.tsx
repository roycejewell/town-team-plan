import Link from "next/link";
import { Logo, btn } from "./ui";
import { AUTHOR, ROLE } from "@/lib/site";

export function Header() {
  return (
    <header className="sticky top-0 z-30 border-b border-line/70 bg-paper/85 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-5">
        <div className="flex items-center gap-3">
          <Logo />
          <span className="rounded-full bg-ink/5 px-2.5 py-1 text-xs font-medium text-ink-700">for Business</span>
        </div>
        <nav className="flex items-center gap-1 text-sm" aria-label="Main">
          <Link href="/memo" className="hidden rounded-full px-3 py-2 text-ink-700 hover:bg-ink/5 sm:block">Growth memo</Link>
          <Link href="/contact-sales?src=nav" className="hidden rounded-full px-3 py-2 text-ink-700 hover:bg-ink/5 sm:block">Talk to Sales</Link>
          <Link href="/build?src=nav" className={btn({ size: "sm" })}>Build your plan</Link>
        </nav>
      </div>
    </header>
  );
}

export function ConceptBanner() {
  return (
    <div className="bg-ink px-4 py-2 text-center text-[13px] text-white/85">
      An unofficial concept by {AUTHOR} for Town&apos;s {ROLE} role. Not affiliated with Town.{" "}
      <Link href="/memo" className="underline underline-offset-2 hover:text-white">Read the memo</Link>
    </div>
  );
}

export function Footer() {
  return (
    <footer className="mt-24 border-t border-line">
      <div className="mx-auto flex max-w-6xl flex-col gap-2 px-5 py-10 text-sm text-muted sm:flex-row sm:justify-between">
        <p>Concept by {AUTHOR} · Town brand assets © Town.com, Inc.</p>
        <p>Pricing and routines from town.com, Dec 2026. Time savings are illustrative.</p>
      </div>
    </footer>
  );
}
