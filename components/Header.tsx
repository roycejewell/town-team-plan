import Link from "next/link";
import { AUTHOR, ROLE } from "@/lib/site";
import { Logo } from "./ui";

export function Header() {
  return (
    <header className="border-b border-line/70">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-5">
        <div className="flex items-center gap-3">
          <Logo />
          <span className="rounded-full bg-ink/5 px-2.5 py-1 text-xs font-medium text-ink-700">for Business</span>
        </div>
        <Link href="/memo" className="rounded-full px-3 py-2 text-sm text-ink-700 hover:bg-ink/5">Growth memo</Link>
      </div>
    </header>
  );
}

export function ConceptBanner() {
  return (
    <div className="bg-ink px-4 py-2 text-center text-[13px] text-white/85">
      An unofficial concept by {AUTHOR} for Town&apos;s {ROLE} role. Not affiliated with Town.
    </div>
  );
}
