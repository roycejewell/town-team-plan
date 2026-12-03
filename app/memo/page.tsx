/* eslint-disable @next/next/no-img-element */
import type { Metadata } from "next";
import Link from "next/link";
import type { ReactNode } from "react";
import { FunnelChart } from "@/components/FunnelChart";
import { TrackOnMount } from "@/components/Track";
import { Eyebrow, btn } from "@/components/ui";
import { AUTHOR } from "@/lib/site";

export const metadata: Metadata = { title: "Growth memo" };

function H({ children }: { children: ReactNode }) {
  return <h2 className="mt-14 font-slab text-2xl font-medium">{children}</h2>;
}

export default function Memo() {
  return (
    <article className="mx-auto max-w-2xl px-5 py-16 text-[17px] leading-relaxed text-ink-700 [&_p]:mt-4 [&_li]:mt-2">
      <TrackOnMount name="page_viewed" props={{ path: "/memo" }} />
      <Eyebrow>Growth memo · {AUTHOR}</Eyebrow>
      <h1 className="mt-3 font-slab text-5xl leading-tight font-medium text-ink">Turn champions into Business deals</h1>
      <p className="text-xl">
        Town for Business launched on December 1. Most of those deals will start the same way: one person who loves their
        Townie, trying to get their team on it. This concept gives that person a better tool than a template.
      </p>

      <H>The problem</H>
      <p>
        Self-serve gets Town into a company one person at a time. Business only closes when three other people say yes: the
        team lead (is it worth it?), IT (is it safe?) and finance (what does it cost?). Today the champion gets one static
        &ldquo;Send this to IT&rdquo; email at the bottom of <code>/business</code>. The page talks to all three audiences at
        once, and the sales form knows nothing about what the visitor just read.
      </p>

      <H>The bet</H>
      <p>
        <strong className="font-medium text-ink">If</strong> champions can build a plan for their team in 60 seconds and
        forward one link that opens a version written for each approver,{" "}
        <strong className="font-medium text-ink">then</strong> more <code>/business</code> visitors become Business
        conversions, because every forward puts a decision-maker on a page built for them.
      </p>

      <H>What&apos;s in the build</H>
      <ul className="list-disc pl-5">
        <li><strong className="font-medium text-ink">Builder</strong>: 3 steps, live preview, recommendations scored from Town&apos;s real routine library against the team&apos;s tools.</li>
        <li><strong className="font-medium text-ink">Plan page</strong>: one URL, three views (<code>?for=lead|it|finance</code>) that reorder sections and change the headline. Every plan gets its own share image.</li>
        <li><strong className="font-medium text-ink">Champion tools</strong>: pre-written emails per approver, a plan-linked IT email, and a sales form pre-filled from the plan.</li>
        <li><strong className="font-medium text-ink">Experiments</strong>: assigned on the server by cookie (no flicker), Statsig-shaped config, pinnable with <code>?exp_name=variant</code>. Open the growth toolbar to switch arms.</li>
        <li><strong className="font-medium text-ink">Events</strong>: one typed <code>track()</code>; here it feeds toasts and the inspector, in production it&apos;s a one-line Statsig adapter.</li>
      </ul>

      <H>How we&apos;d measure it</H>
      <ul className="list-disc pl-5">
        <li><strong className="font-medium text-ink">Primary:</strong> Business conversions (Team plan start or sales-accepted lead) per <code>/business</code> visitor.</li>
        <li><strong className="font-medium text-ink">Secondary:</strong> builder completion, share rate, forwarded views per plan, conversion of forwarded viewers (the loop&apos;s k-factor), IT emails sent.</li>
        <li><strong className="font-medium text-ink">Guardrails:</strong> sales-accepted lead rate (pre-fill must not add junk), <code>/business</code> LCP, and individual sign-ups (the hero change must not cannibalize them).</li>
      </ul>

      <div className="mt-8"><FunnelChart /></div>

      <H>Decision rules</H>
      <ul className="list-disc pl-5">
        <li><strong className="font-medium text-ink">Ship</strong> if primary conversion is up at 95% confidence and no guardrail drops more than 5%.</li>
        <li><strong className="font-medium text-ink">Iterate</strong> if builds are high but forwards are low: the plan page isn&apos;t convincing; test the view headlines and the share bar position.</li>
        <li><strong className="font-medium text-ink">Kill the hero test, keep the builder</strong> if the hero swap hurts individual sign-ups: move the entry point into the IT module and post-signup onboarding.</li>
        <li>Even a loss teaches us which approver blocks deals, from where forwarded viewers drop off.</li>
      </ul>

      <H>What I&apos;d build next</H>
      <ul className="list-disc pl-5">
        <li>Pre-fill the team&apos;s tools from the champion&apos;s connected integrations when they&apos;re signed in.</li>
        <li>Send plan answers into the CRM so sales opens the call with the team&apos;s routines, not discovery questions.</li>
        <li>Department pages (&ldquo;Town for sales teams&rdquo;) built from the same data, for search and AI answers, translated into the 8 languages town.com already supports.</li>
        <li>A post-signup nudge: when a user&apos;s Townie gets asked about by teammates, suggest building the plan.</li>
      </ul>

      <H>How I built it</H>
      <p>
        Next.js 16 (App Router, Cache Components), TypeScript, Tailwind v4 with tokens following Town&apos;s primitive →
        semantic structure. No database: a plan is just its query string, so every plan page is the same for the same
        answers, cacheable, and impossible to lose. I built it with Claude Code as a pair. I directed the architecture and
        the growth reasoning, and reviewed and edited its output.
      </p>

      <div className="mt-12 flex flex-wrap gap-3">
        <Link href="/build?src=memo" className={btn({ size: "lg" })}>Try the builder</Link>
        <Link href="/" className={btn({ size: "lg", variant: "secondary" })}>Back to the page</Link>
      </div>
    </article>
  );
}
