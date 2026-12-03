import { AUTHOR, ROLE } from "@/lib/site";
import { MemoButton } from "./DevToolbar";
import { Logo, chip } from "./ui";

export function Header() {
  return (
    <header className="mx-auto flex w-full max-w-6xl items-center justify-between gap-3 px-5 py-3">
      <div className={`${chip} flex h-[46px] items-center gap-2.5 px-3`}>
        <Logo />
        <span className="text-sm text-muted">for Business</span>
      </div>
      <div className={`${chip} p-1.5`}>
        <MemoButton />
      </div>
    </header>
  );
}

export function ConceptBanner() {
  return (
    <div className="bg-ink px-4 py-2 text-center text-sm tracking-[0.02em] text-white/95">
      An unofficial concept by {AUTHOR} for Town&apos;s {ROLE} role. Not affiliated with Town.
    </div>
  );
}
