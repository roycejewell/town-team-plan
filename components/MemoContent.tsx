import type { ReactNode } from "react";
import { AUTHOR } from "@/lib/site";
import { FunnelChart } from "./FunnelChart";
import { Eyebrow } from "./ui";

/** The growth memo. Rendered on /memo and in the Growth toolbar's Memo tab. */
function H({ compact, children }: { compact: boolean; children: ReactNode }) {
  return <h2 className={`font-slab font-light text-ink ${compact ? "mt-8 text-xl" : "mt-14 text-2xl"}`}>{children}</h2>;
}

export function MemoContent({ compact = false }: { compact?: boolean }) {
  const Title = compact ? "h2" : "h1";
  return (
    <div className={`text-ink-700 [&_code]:font-mono [&_code]:text-[0.9em] ${compact ? "text-[14px] leading-relaxed [&_li]:mt-1.5 [&_p]:mt-3" : "text-[17px] leading-relaxed [&_li]:mt-2 [&_p]:mt-4"}`}>
      <Eyebrow>Growth memo · {AUTHOR}</Eyebrow>
      <Title className={`mt-3 font-slab leading-tight font-light text-ink ${compact ? "text-3xl" : "text-5xl"}`}>Turn champions into Business deals</Title>
      <p className={compact ? "text-base" : "text-xl"}>
        Town for Business launched on December 1. Most of those deals will start the same way: one person who loves their
        Townie, trying to get their team on it. This concept gives that person a better tool than a template.
      </p>

      <H compact={compact}>The problem</H>
      <p>
        Self-serve gets Town into a company one person at a time. Business only closes when three other people say yes: the
        team lead (is it worth it?), IT (is it safe?) and finance (what does it cost?). Today the champion gets one static
        &ldquo;Send this to IT&rdquo; email at the bottom of <code>/business</code>, on a page that talks to all three
        audiences at once.
      </p>

      <H compact={compact}>The bet</H>
      <p>
        <strong className="font-medium text-ink">If</strong> champions can build a plan for their team in 60 seconds and
        forward one link that opens a version written for each approver,{" "}
        <strong className="font-medium text-ink">then</strong> more <code>/business</code> visitors become Business
        conversions, because every forward puts a decision-maker on a page built for them.
      </p>

      <H compact={compact}>What&apos;s in the build</H>
      <p>Deliberately small: one entry point, one flow, one thing to do at the end.</p>
      <ul className="list-disc pl-5">
        <li><strong className="font-medium text-ink">A hero and one button.</strong> No nav, no competing CTAs. The only job of the page is to start the builder.</li>
        <li><strong className="font-medium text-ink">Builder</strong>: 3 short steps with a live preview. Routines are scored from Town&apos;s real library against the team&apos;s jobs and tools.</li>
        <li><strong className="font-medium text-ink">Plan page</strong>: a standalone landing page per team. <code>?for=lead|it|finance</code> gives each approver only their part (routines, controls, or cost), plus a personalized share image.</li>
        <li><strong className="font-medium text-ink">One next step</strong>: forward it to whoever says yes, with a pre-written email per approver. Starting on Team Free is the fallback.</li>
        <li><strong className="font-medium text-ink">Experiments</strong>: assigned on the server by cookie (no flicker), Statsig-shaped config, pinnable with <code>?exp_name=variant</code>. Switch arms in the Experiments tab of this toolbar.</li>
        <li><strong className="font-medium text-ink">Events</strong>: one typed <code>track()</code>. Here it feeds the growth toolbar; in production it&apos;s a one-line Statsig adapter.</li>
      </ul>

      <H compact={compact}>Two tests to start</H>
      <ul className="list-disc pl-5">
        <li><code>home_hero_copy</code>: &ldquo;make the case&rdquo; (the champion&apos;s actual job) vs. a generic team pitch. Metric: builder starts per visitor.</li>
        <li><code>plan_primary_cta</code>: &ldquo;Start on Town&rdquo; vs. &ldquo;Forward this plan&rdquo; as the primary button. Metric: forwarded views per plan, with Team starts as the guardrail.</li>
      </ul>

      <H compact={compact}>How we&apos;d measure it</H>
      <ul className="list-disc pl-5">
        <li><strong className="font-medium text-ink">Primary:</strong> Business conversions (Team plan started) per home visitor.</li>
        <li><strong className="font-medium text-ink">Secondary:</strong> builder completion, share rate, forwarded views per plan, and conversion of forwarded viewers (the loop&apos;s k-factor).</li>
        <li><strong className="font-medium text-ink">Guardrails:</strong> Team Free starts from the plan page, and page speed (LCP) on the plan page.</li>
      </ul>

      <div className="mt-6"><FunnelChart /></div>

      <H compact={compact}>Decision rules</H>
      <ul className="list-disc pl-5">
        <li><strong className="font-medium text-ink">Ship</strong> the winning arm if it moves its metric at 95% confidence and no guardrail drops more than 5%.</li>
        <li><strong className="font-medium text-ink">Iterate</strong> if plans get built but rarely forwarded: the plan page isn&apos;t convincing; test the view headlines and the forward block.</li>
        <li><strong className="font-medium text-ink">Read the drop-off by view.</strong> If IT views convert worst, IT is the blocker, and the IT version gets the next round of work.</li>
      </ul>

      <H compact={compact}>What I&apos;d build next</H>
      <ul className="list-disc pl-5">
        <li>Pre-fill the team&apos;s tools from the champion&apos;s connected integrations when they&apos;re signed in.</li>
        <li>Send plan answers into the CRM, so if a team does talk to sales, the call starts from their plan.</li>
        <li>Department pages (&ldquo;Town for sales teams&rdquo;) built from the same data, for search and AI answers, translated into the 8 languages town.com already supports.</li>
        <li>A post-signup nudge: when a user&apos;s Townie gets asked about by teammates, suggest building the plan.</li>
      </ul>

      <H compact={compact}>How I built it</H>
      <p>
        Next.js 16 (App Router, Cache Components), TypeScript, Tailwind v4 with tokens following Town&apos;s primitive →
        semantic structure. No database: a plan is just its query string, so every plan page is the same for the same
        answers, cacheable, and impossible to lose. I built it with Claude Code as a pair. I directed the architecture and
        the growth reasoning, and reviewed and edited its output.
      </p>

    </div>
  );
}
