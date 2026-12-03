import Link from "next/link";
import type { ComponentProps, ReactNode } from "react";

// Measured from town.com: 6px corners, weight 450, ink fill or a 20% ink outline.
const base =
  "inline-flex items-center justify-center gap-2 rounded-control font-[450] tracking-[0.0125em] whitespace-nowrap transition-colors duration-150 ease-town disabled:opacity-40 disabled:pointer-events-none";
const sizes = { sm: "h-[34px] px-2.5 text-sm", md: "h-10 px-3 text-base", lg: "h-11 px-3.5 text-lg" };
const variants = {
  primary: "bg-ink text-white/95 border border-transparent hover:bg-ink-700",
  secondary: "text-ink border border-line-strong hover:bg-ink/5",
  ghost: "text-ink hover:bg-ink/5",
};

export type BtnStyle = { variant?: keyof typeof variants; size?: keyof typeof sizes; className?: string };
export const btn = ({ variant = "primary", size = "md", className = "" }: BtnStyle = {}) =>
  `${base} ${sizes[size]} ${variants[variant]} ${className}`;

export function Eyebrow({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <p className={`text-[13px] font-medium uppercase tracking-[0.08em] text-muted ${className}`}>{children}</p>;
}

export function Hand({ children, className = "", style }: { children: ReactNode; className?: string; style?: React.CSSProperties }) {
  return <span className={`font-hand text-xl leading-none ${className}`} style={style}>{children}</span>;
}

export function Card({ className = "", ...rest }: ComponentProps<"div">) {
  return <div className={`rounded-card border border-line bg-surface ${className}`} {...rest} />;
}

/** town.com's floating nav groups: off-white, 10px corners, hairline inset ring. */
export const chip = "rounded-card bg-surface shadow-[inset_0_0_0_1px_var(--sem-border)]";

export function Logo({ className = "" }: { className?: string }) {
  return (
    <Link href="/" className={`inline-flex items-center gap-2 ${className}`} aria-label="Town for Business concept, home">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/town/global/town-wordmark.svg" alt="" width={83} height={20} className="h-5 w-auto" />
    </Link>
  );
}

export function Check({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 16 16" aria-hidden className={`size-4 shrink-0 ${className}`}>
      <path d="M3.5 8.5l3 3 6-7" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function Arrow({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 16 16" aria-hidden className={`size-4 shrink-0 ${className}`}>
      <path d="M3 8h10m-4-4 4 4-4 4" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
