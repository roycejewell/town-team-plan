import Link from "next/link";
import type { ComponentProps, ReactNode } from "react";

const base =
  "inline-flex items-center justify-center gap-2 rounded-full font-medium transition-[background,transform,box-shadow] duration-150 ease-town active:scale-[0.98] disabled:opacity-40 disabled:pointer-events-none";
const sizes = { md: "h-11 px-5 text-[15px]", lg: "h-13 px-7 text-base", sm: "h-9 px-4 text-sm" };
const variants = {
  primary: "bg-ink text-white hover:bg-ink-700 shadow-[0_1px_0_rgba(0,0,0,.1)]",
  secondary: "bg-surface text-ink border border-line-strong hover:border-ink/40",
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
  return <div className={`rounded-3xl border border-line bg-surface ${className}`} {...rest} />;
}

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
