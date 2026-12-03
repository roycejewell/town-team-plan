"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { track } from "@/lib/track";
import { btn } from "./ui";

const LAST_PLAN = "tt_last_plan";
export const rememberPlan = (query: string, team: string) =>
  localStorage.setItem(LAST_PLAN, JSON.stringify({ query, team }));

const STATIC_BODY = `Hi, our team would like to use Town, an AI assistant built for teams. Each person gets a Townie that handles their email, calendar, and follow-ups. Townies work with each other to un-silo knowledge and speed up work.

Unlike AI tools on personal accounts, Town gives IT control: admins manage roles, invites, and integrations, and users approve actions by default. Town is SOC 2 Type 2 validated, and does not train on our data unless we explicitly opt in. Its AI providers are prohibited from training on our data, too. We can start small, with no seat minimum.

Details are at town.com/trust. What would you need to approve it?`;

/**
 * Town's existing "Send this to IT" block, upgraded. Experiment it_email_format:
 *  - static:    the current template, verbatim from town.com/business
 *  - plan_link: links to a plan page opened in the IT view
 */
export function ITEmail({ variant }: { variant: string }) {
  const [name, setName] = useState("");
  const [to, setTo] = useState("");
  const [plan, setPlan] = useState<{ query: string; team: string } | null>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    try { setPlan(JSON.parse(localStorage.getItem(LAST_PLAN) ?? "null")); } catch {}
  }, []);

  const linkPlan = variant === "plan_link";
  const planUrl = plan ? `${location.origin}/plan?${plan.query}${plan.query.includes("for=") ? "" : "&for=it"}` : null;
  const subject = linkPlan && plan ? `Can we approve Town for ${plan.team}?` : "Can we approve Town for our team?";
  const body = linkPlan && planUrl
    ? `Hi, ${plan!.team} would like to use Town, an AI assistant built for teams. I put together a one-page plan with exactly what we'd turn on, the admin controls you'd have, and what it costs:\n\n${planUrl}\n\nThe short version: approvals are on by default, admins control roles, invites and integrations, Town is SOC 2 Type 2 and CASA Tier 2, and nothing is used for model training. There's no seat minimum, so we can start small.\n\nWhat would you need to approve it?${name ? `\n\n${name}` : ""}`
    : `${STATIC_BODY}${name ? `\n\n${name}` : ""}`;

  const send = () => {
    track("it_email_sent", { variant, method: "mailto" });
    location.href = `mailto:${encodeURIComponent(to)}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  };
  const copy = async () => {
    await navigator.clipboard.writeText(`Subject: ${subject}\n\n${body}`);
    track("it_email_sent", { variant, method: "copy" });
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const needsPlan = linkPlan && !plan;

  return (
    <div className="overflow-hidden rounded-3xl border border-line bg-surface shadow-[0_20px_60px_-30px_rgba(0,0,0,.25)]">
      <div className="flex items-center gap-2 border-b border-line bg-paper px-5 py-3 text-sm">
        <span className="font-slab font-medium">Town Mail</span>
        <span className="ml-auto font-mono text-[11px] text-muted">it_email_format: {variant}</span>
      </div>
      <div className="divide-y divide-line text-[15px]">
        <label className="flex items-center gap-3 px-5 py-3">
          <span className="w-16 text-muted">Name</span>
          <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Your name" className="flex-1 bg-transparent outline-none placeholder:text-faint" />
        </label>
        <label className="flex items-center gap-3 px-5 py-3">
          <span className="w-16 text-muted">To</span>
          <input value={to} onChange={(e) => setTo(e.target.value)} type="email" placeholder="it@yourcompany.com" className="flex-1 bg-transparent outline-none placeholder:text-faint" />
        </label>
        <p className="px-5 py-3"><span className="text-muted">Subject: </span>{subject}</p>
        {needsPlan ? (
          <div className="px-5 py-8 text-center">
            <p className="mx-auto max-w-sm text-muted">IT approves faster when they can see exactly what you&apos;d turn on. Build your team&apos;s plan first; the email links to it.</p>
            <Link href="/build?src=it_module" className={btn({ className: "mt-4" })} onClick={() => track("cta_clicked", { id: "build_from_it", surface: "it_module", variant })}>
              Build the plan (60 sec)
            </Link>
          </div>
        ) : (
          <p className="max-h-64 overflow-y-auto whitespace-pre-line px-5 py-4 leading-relaxed text-ink-700">{body}</p>
        )}
      </div>
      {!needsPlan && (
        <div className="flex flex-wrap gap-2 border-t border-line px-5 py-4">
          <button onClick={send} className={btn()}>Send email</button>
          <button onClick={copy} className={btn({ variant: "secondary" })} aria-live="polite">{copied ? "Copied" : "Copy text"}</button>
        </div>
      )}
    </div>
  );
}
