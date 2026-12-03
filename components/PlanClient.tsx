"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { track, type View } from "@/lib/track";
import { btn, chip } from "./ui";

const VIEWS: { id: View; label: string }[] = [
  { id: "lead", label: "Team lead" },
  { id: "it", label: "IT" },
  { id: "finance", label: "Finance" },
];

export function ViewSwitcher({ view, baseQuery }: { view: View; baseQuery: string }) {
  return (
    <nav aria-label="Viewing as" className={`${chip} inline-flex items-center gap-0.5 p-1.5 text-sm`}>
      <span className="hidden px-2.5 text-muted sm:inline">Viewing as</span>
      {VIEWS.map((v) => (
        <Link
          key={v.id}
          href={`/plan?${baseQuery}${v.id === "lead" ? "" : `&for=${v.id}`}`}
          scroll={false}
          aria-current={v.id === view ? "page" : undefined}
          onClick={() => v.id !== view && track("plan_view_switched", { from: view, to: v.id })}
          className={`inline-flex h-[34px] items-center rounded-control px-2.5 font-[450] transition-colors ${v.id === view ? "bg-ink text-white/95" : "hover:bg-ink/5"}`}
        >
          {v.label}
        </Link>
      ))}
    </nav>
  );
}

/** Records the view, and whether this visitor arrived on a forwarded link. */
export function PlanViewTracker({ view, isNew, query }: { view: View; isNew: boolean; query: string }) {
  useEffect(() => {
    track("page_viewed", { path: "/plan", view });
    if (isNew) {
      // Clean the one-time flag so a copied URL is the canonical one.
      history.replaceState(null, "", `/plan?${query}${view === "lead" ? "" : `&for=${view}`}`);
    } else if (view !== "lead") {
      track("plan_viewed_forwarded", { for: view });
    }
  }, [view, isNew, query]);
  return null;
}

type Email = { view: View; to: string; subject: string; body: string };

export function ShareBar({ baseQuery, emails, current }: { baseQuery: string; emails: Email[]; current: View }) {
  const [copied, setCopied] = useState<string | null>(null);
  const [origin, setOrigin] = useState("");
  useEffect(() => setOrigin(location.origin), []);

  const url = (v: View) => `${origin}/plan?${baseQuery}${v === "lead" ? "" : `&for=${v}`}`;

  const copy = async (v: View) => {
    await navigator.clipboard.writeText(url(v));
    track("plan_shared", { method: "copy_link", for: v });
    setCopied(v);
    setTimeout(() => setCopied(null), 1800);
  };

  return (
    <ul className="divide-y divide-line overflow-hidden rounded-card border border-line bg-surface">
      {emails.map((e) => (
        <li key={e.view} className="flex flex-wrap items-center gap-3 px-5 py-4">
          <div className="mr-auto min-w-0">
            <p className="font-medium">
              {e.to}
              {e.view === current && <span className="ml-2 text-sm font-normal text-muted">(this version)</span>}
            </p>
            <p className="truncate text-sm text-muted">&ldquo;{e.subject}&rdquo;</p>
          </div>
          <button onClick={() => copy(e.view)} className={btn({ variant: "secondary", size: "sm" })} aria-live="polite">
            {copied === e.view ? "Copied" : "Copy link"}
          </button>
          <a
            href={`mailto:?subject=${encodeURIComponent(e.subject)}&body=${encodeURIComponent(e.body.replace("{link}", url(e.view)))}`}
            onClick={() => track("plan_shared", { method: "email", for: e.view })}
            className={btn({ size: "sm" })}
          >
            Email
          </a>
        </li>
      ))}
    </ul>
  );
}
