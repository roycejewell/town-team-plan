"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { track, type View } from "@/lib/track";
import { rememberPlan } from "./ITEmail";
import { btn } from "./ui";

const VIEWS: { id: View; label: string }[] = [
  { id: "lead", label: "Team lead" },
  { id: "it", label: "IT" },
  { id: "finance", label: "Finance" },
];

export function ViewSwitcher({ view, baseQuery }: { view: View; baseQuery: string }) {
  return (
    <nav aria-label="Viewing as" className="inline-flex items-center gap-1 rounded-full border border-line bg-surface p-1 text-sm">
      <span className="px-3 text-muted">Viewing as</span>
      {VIEWS.map((v) => (
        <Link
          key={v.id}
          href={`/plan?${baseQuery}${v.id === "lead" ? "" : `&for=${v.id}`}`}
          scroll={false}
          aria-current={v.id === view ? "page" : undefined}
          onClick={() => v.id !== view && track("plan_view_switched", { from: view, to: v.id })}
          className={`rounded-full px-3 py-1.5 transition-colors ${v.id === view ? "bg-ink text-white" : "hover:bg-ink/5"}`}
        >
          {v.label}
        </Link>
      ))}
    </nav>
  );
}

/** Records the view, and whether this visitor arrived on a forwarded link. */
export function PlanViewTracker({ view, isNew, query, team }: { view: View; isNew: boolean; query: string; team: string }) {
  useEffect(() => {
    track("page_viewed", { path: "/plan", view });
    if (isNew) {
      rememberPlan(query, team);
      // Clean the one-time flag so a copied URL is the canonical one.
      history.replaceState(null, "", `/plan?${query}${view === "lead" ? "" : `&for=${view}`}`);
    } else if (view !== "lead") {
      track("plan_viewed_forwarded", { for: view });
    }
  }, [view, isNew, query, team]);
  return null;
}

type Email = { view: View; to: string; subject: string; body: string };

export function ShareBar({ baseQuery, emails }: { baseQuery: string; emails: Email[] }) {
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
    <div className="rounded-3xl border border-line bg-surface p-6">
      <p className="font-slab text-2xl font-medium">Forward it to whoever says yes</p>
      <p className="mt-1 text-ink-700">Each link opens the version written for that person.</p>
      <ul className="mt-6 space-y-3">
        {emails.map((e) => (
          <li key={e.view} className="flex flex-wrap items-center gap-3 rounded-2xl bg-paper p-3 pl-4">
            <span className="min-w-28 font-medium">{e.to}</span>
            <span className="mr-auto hidden truncate text-sm text-muted md:block">&ldquo;{e.subject}&rdquo;</span>
            <button onClick={() => copy(e.view)} className={btn({ variant: "secondary", size: "sm" })} aria-live="polite">
              {copied === e.view ? "Link copied" : "Copy link"}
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
    </div>
  );
}
