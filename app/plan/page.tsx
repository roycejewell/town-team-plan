/* eslint-disable @next/next/no-img-element */
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getExperiment } from "@/lib/experiments.server";
import { AUTHOR } from "@/lib/site";
import { Suspense, type ReactNode } from "react";
import { PlanViewTracker, ShareBar, ViewSwitcher } from "@/components/PlanClient";
import { TownieLineup } from "@/components/Townies";
import { Exposure, TrackContext, TrackLink } from "@/components/Track";
import { Arrow, Check, Eyebrow, btn, chip } from "@/components/ui";
import { FEATURES, FOUNDATION, IDP, PLANS, ROUTINES, TOOLS, TOWN, TOWNIES, toolLogo } from "@/lib/data";
import { estimate, fmt, parsePlan, planName, recommend, toQuery, usd, type Estimate, type PlanInput, type ScoredRoutine, type View } from "@/lib/plan";

type SP = Promise<Record<string, string | string[] | undefined>>;

const viewOf = (v: unknown): View => (v === "it" || v === "finance" ? v : "lead");

export async function generateMetadata({ searchParams }: { searchParams: SP }): Promise<Metadata> {
  const sp = await searchParams;
  const p = parsePlan(sp);
  if (!p) return { title: "Plan not found" };
  const view = viewOf(sp.for);
  const title =
    view === "it" ? `${p.team} wants Town — for IT` : view === "finance" ? `What Town would cost ${p.team}` : `A plan for ${p.team} to work with Town`;
  const og = `/api/og?${toQuery(p, view)}`;
  return {
    title,
    description: `${p.size} Townies, ${recommend(p).length} team routines, and the controls and costs to approve it.`,
    openGraph: { title, images: [{ url: og, width: 1200, height: 630 }] },
    twitter: { card: "summary_large_image", title, images: [og] },
  };
}

export default function PlanPage({ searchParams }: { searchParams: SP }) {
  return (
    <Suspense fallback={<div className="min-h-screen" />}>
      <Plan searchParams={searchParams} />
    </Suspense>
  );
}

const CADENCE: Record<string, string> = {
  daily: "Every weekday",
  "per-meeting": "After every meeting",
  weekly: "Weekly",
  monthly: "Monthly",
};

/** Deterministic set of Townies for the team: their department's first. */
function teamTownies(p: PlanInput) {
  const others = TOWNIES.filter((t) => t !== p.dept.townie);
  const seed = [...p.team].reduce((s, c) => s + c.charCodeAt(0), p.size);
  const rotated = [...others.slice(seed % others.length), ...others.slice(0, seed % others.length)];
  return [p.dept.townie, ...rotated].slice(0, Math.min(5, p.size));
}

async function Plan({ searchParams }: { searchParams: SP }) {
  const sp = await searchParams;
  const p = parsePlan(sp);
  if (!p) notFound();
  const view = viewOf(sp.for);
  const routines = recommend(p);
  const est = estimate(p, routines);
  const baseQuery = toQuery(p);
  const townies = teamTownies(p);
  const cta = await getExperiment("plan_primary_cta");
  const forwardFirst = cta.get<string>("primary", "start") === "forward";

  // Each approver gets only the part they need.
  const body: Record<View, ReactNode> = {
    lead: (
      <>
        <RoutinesSection p={p} routines={routines} />
        <TogetherSection p={p} />
      </>
    ),
    it: (
      <>
        <ITSection p={p} />
        <ObjectionsSection p={p} />
      </>
    ),
    finance: <FinanceSection p={p} est={est} />,
  };

  const hero: Record<View, { eyebrow: string; title: ReactNode; sub: string }> = {
    lead: {
      eyebrow: `A plan for your ${p.dept.team}`,
      title: <>{p.team}, with a Townie for every teammate.</>,
      sub: `${routines.length} routines your team would run from day one, and how Townies work together so nobody waits on anyone.`,
    },
    it: {
      eyebrow: "For IT",
      title: <>{p.team} wants Town. Here&apos;s everything you control.</>,
      sub: "Approvals on by default, admin controls for roles, invites and integrations, and a policy engine that checks every request.",
    },
    finance: {
      eyebrow: "For Finance",
      title: <>What Town would cost {p.team}, and what it gives back.</>,
      sub: "One bill, pooled credits, spend by routine and by person, and a monthly cap on overage.",
    },
  };
  const h = hero[view];

  const stats: Record<View, [string, string, string][]> = {
    lead: [
      ["Back each month", `~${fmt(est.teamHours)} hrs`, `≈ ${est.fte} people's time`],
      ["Team routines", String(routines.length), "ready on day one"],
      ["Townies", String(p.size), "one per teammate"],
    ],
    it: [
      ["Approvals", "On", "by default"],
      ["Compliance", "SOC 2", "Type 2 + CASA Tier 2"],
      ["Model training", "Off", "by Town and providers"],
    ],
    finance: [
      ["Plan", est.perSeat ? `${usd(est.perSeat)}/seat` : "Custom", planName(est.plan)],
      ["Shared credits", fmt(est.pool), "pooled each month"],
      ["Back each month", `~${fmt(est.teamHours)} hrs`, `≈ ${est.fte} people's time`],
    ],
  };

  const emails = [
    {
      view: "lead" as View, to: "Your team lead", subject: `A plan for ${p.team} to work with Town`,
      body: `Hey, I've been using Town and put together a plan for our team: the routines we'd run and roughly ${est.teamHours} hours a month back.\n\n{link}\n\nWorth a look?`,
    },
    {
      view: "it" as View, to: "IT", subject: `Can we approve Town for ${p.team}?`,
      body: `Hi, ${p.team} would like to use Town, an AI assistant built for teams. This page covers the admin controls, approvals, security posture and data handling:\n\n{link}\n\nWhat would you need to approve it?`,
    },
    {
      view: "finance" as View, to: "Finance", subject: `What Town would cost ${p.team}`,
      body: `Hi, we're looking at Town for ${p.team}. Here's the estimated cost, how credits are pooled, and how spend gets capped:\n\n{link}\n\nHappy to walk through it.`,
    },
  ];

  const startBtn = (primary: boolean) => (
    <TrackLink
      href={`${TOWN}/sign-up`}
      className={btn({ size: "lg", variant: primary ? "primary" : "secondary" })}
      event={{ id: "plan_start", surface: `plan_hero_${view}`, variant: cta.variant }}
    >
      Start {p.team} on Town {primary && <Arrow />}
    </TrackLink>
  );
  const forwardBtn = (primary: boolean) => (
    <a href="#forward" className={btn({ size: "lg", variant: primary ? "primary" : "secondary" })}>
      Forward this plan {primary && <Arrow />}
    </a>
  );

  return (
    <div className="min-h-dvh">
      <PlanViewTracker view={view} isNew={sp.new === "1"} query={baseQuery} />
      <TrackContext value={{ plan_dept: p.dept.id, plan_size: p.size, plan_view: view }} />
      <Exposure name={cta.name} variant={cta.variant} />

      {/* Standalone top bar: brand + who this is for + view switcher. No site nav. */}
      <header className="sticky top-0 z-30">
        <div className="mx-auto flex max-w-6xl items-center gap-3 px-5 py-3">
          <div className={`${chip} flex h-[46px] items-center gap-2.5 px-3`}>
            <Link href="/" aria-label="Town for Business concept, home" className="rounded-control">
              <img src="/town/global/town-wordmark.svg" alt="" width={83} height={20} className="h-5 w-auto" />
            </Link>
            <span className="hidden text-sm text-muted sm:inline">A plan for {p.team}</span>
          </div>
          <div className="ml-auto">
            <ViewSwitcher view={view} baseQuery={baseQuery} />
          </div>
        </div>
      </header>

      <main id="main">
        {/* Hero */}
        <section className="relative overflow-hidden" style={{ background: `linear-gradient(180deg, ${p.dept.wash} 0%, var(--sem-bg) 100%)` }}>
          <div className="mx-auto grid max-w-6xl items-end gap-10 px-5 pt-14 pb-14 md:grid-cols-[1.2fr_1fr]">
            <div key={view} className="animate-rise">
              <Eyebrow>{h.eyebrow}</Eyebrow>
              <h1 className="mt-3 font-slab text-[40px] leading-[1.06] font-light tracking-tight text-balance md:text-[56px]">{h.title}</h1>
              <p className="mt-5 max-w-xl text-lg leading-relaxed text-ink-700">{h.sub}</p>
              <dl className="mt-8 grid max-w-xl grid-cols-3 gap-3">
                {stats[view].map(([l, v, n]) => <Stat key={l} label={l} value={v} note={n} />)}
              </dl>
              <div className="mt-8 flex flex-wrap gap-3">
                {forwardFirst ? <>{forwardBtn(true)}{startBtn(false)}</> : <>{startBtn(true)}{forwardBtn(false)}</>}
              </div>
            </div>
            <div className="relative flex flex-col items-center">
              <img src={p.dept.building} alt="" aria-hidden className="relative z-0 w-[78%] max-w-sm" />
              <TownieLineup names={townies} height={120} className="relative z-10 -mt-16" />
              {p.size > townies.length && (
                <p className="mt-2 font-hand text-2xl text-ink-700">+ {p.size - townies.length} more Townies</p>
              )}
            </div>
          </div>
        </section>

        <div className="mx-auto max-w-6xl space-y-20 px-5 pt-16">
          {body[view]}

          {/* Forward */}
          <section id="forward" className="scroll-mt-24">
            <div className="grid gap-8 md:grid-cols-[1fr_1.4fr] md:items-start">
              <div>
                <SectionHead eyebrow="Next step" title="Forward it to whoever says yes" sub="Each link opens the version written for that person." />
                <img src="/town/home/illustrations/townies/townie-pen-bow.webp" alt="" aria-hidden className="mt-6 hidden h-32 w-auto md:block" />
              </div>
              <div>
                <ShareBar baseQuery={baseQuery} emails={emails} current={view} />
                <p className="mt-4 text-[15px] text-ink-700">
                  Ready now?{" "}
                  <TrackLink href={`${TOWN}/sign-up`} className="font-medium underline underline-offset-2" event={{ id: "plan_team_free", surface: `plan_forward_${view}` }}>
                    Start on Team Free
                  </TrackLink>
                  . No charge and no seat minimum.
                </p>
              </div>
            </div>
          </section>
        </div>
      </main>

      <footer className="mx-auto mt-24 flex max-w-6xl flex-col gap-2 border-t border-line px-5 py-8 text-sm text-muted sm:flex-row sm:justify-between">
        <p>Unofficial concept by {AUTHOR}. Not affiliated with Town.</p>
        <Link href="/build?src=plan_footer" className="underline underline-offset-2 hover:text-ink">Build a plan for another team</Link>
      </footer>
    </div>
  );
}

/* ---------------------------------------------------------------- Pieces */

function Stat({ label, value, note }: { label: string; value: string; note: string }) {
  return (
    <div className="rounded-card border border-line bg-surface/80 p-3.5 backdrop-blur">
      <dt className="text-xs text-muted">{label}</dt>
      <dd className="mt-1 font-slab text-xl font-light tabular-nums md:text-2xl">{value}</dd>
      <dd className="text-xs text-muted">{note}</dd>
    </div>
  );
}

function SectionHead({ eyebrow, title, sub }: { eyebrow: string; title: string; sub?: string }) {
  return (
    <div className="max-w-2xl">
      <Eyebrow>{eyebrow}</Eyebrow>
      <h2 className="mt-2 font-slab text-3xl leading-tight font-light text-balance md:text-4xl">{title}</h2>
      {sub && <p className="mt-3 text-lg text-ink-700">{sub}</p>}
    </div>
  );
}

function RoutinesSection({ p, routines }: { p: PlanInput; routines: ScoredRoutine[] }) {
  return (
    <section>
      <SectionHead
        eyebrow="What your Townies will do"
        title={`Routines to roll out to the whole ${p.dept.team}`}
        sub="Each teammate gets their own copy, running on a schedule or trigger, even with laptops closed."
      />
      <ul className="mt-8 grid gap-4 md:grid-cols-2">
        {routines.map((r, i) => (
          <li key={r.slug} className="animate-rise group relative rounded-card border border-line bg-surface p-6" style={{ animationDelay: `${i * 60}ms` }}>
            <div className="flex items-center gap-2 text-sm">
              <span className="rounded-control px-2.5 py-1 font-medium" style={{ background: p.dept.wash, color: "var(--sem-text)" }}>
                {CADENCE[r.cadence]}
              </span>
            </div>
            <h3 className="mt-4 font-slab text-2xl font-light">{r.name}</h3>
            <p className="mt-1 text-ink-700">{r.tagline}</p>
            <div className="mt-5 flex items-center gap-1.5">
              {r.tools.slice(0, 6).map((t) => (
                <span
                  key={t}
                  title={TOOLS[t].name}
                  className={`grid size-8 place-items-center rounded-lg border ${r.matchedTools.includes(t) ? "border-line-strong bg-surface" : "border-transparent opacity-30 grayscale"}`}
                >
                  <img src={toolLogo(t)} alt={TOOLS[t].name} className="size-4.5 object-contain" />
                </span>
              ))}
              <a
                href={`${TOWN}/routines/${r.slug}`}
                target="_blank"
                rel="noreferrer"
                className="ml-auto inline-flex items-center gap-1 text-sm text-muted hover:text-ink"
              >
                See routine <Arrow className="size-3.5" />
              </a>
            </div>
          </li>
        ))}
      </ul>
      <div className="mt-4 flex flex-wrap items-center gap-x-6 gap-y-2 rounded-card bg-butter px-6 py-4 text-[15px]">
        <span className="font-hand text-2xl">and every Townie starts with</span>
        {FOUNDATION.map((s) => (
          <span key={s} className="flex items-center gap-1.5"><Check className="text-grass" />{ROUTINES[s].name}</span>
        ))}
      </div>
    </section>
  );
}

function TogetherSection({ p }: { p: PlanInput }) {
  return (
    <section>
      <SectionHead eyebrow="Why it's better as a team" title="Townies work together, so your team doesn't wait on each other" />
      <ul className="mt-8 grid gap-4 sm:grid-cols-2">
        {p.dept.featureOrder.map((f) => (
          <li key={f} className="flex gap-5 rounded-card border border-line bg-surface p-6">
            <img src={FEATURES[f].illo} alt="" aria-hidden className="h-28 w-24 shrink-0 object-contain" />
            <div>
              <h3 className="font-slab text-xl font-light">{FEATURES[f].title}</h3>
              <p className="mt-2 text-ink-700">{FEATURES[f].body}</p>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}

function ITSection({ p }: { p: PlanInput }) {
  const idp = IDP.find((x) => x.id === p.idp)!;
  const items = [
    ["Approvals on by default", "Nothing sends without a person's approval. Admins choose which actions need sign-off, per routine and per tool."],
    ["Town Sheriff", "A policy engine that checks every request a Townie gets: who's asking, what they want, and where the information would go."],
    ["Roles and access", "Admins control who can invite, share and edit, which integrations are on, and who can roll out routines."],
    [idp.id === "other" ? "Company-wide setup" : `Set up from ${idp.label}`, "Lock Town to your company's domain and block personal email and calendar accounts."],
    ["No training on your data", "Not by Town, and not by its AI providers, whose API terms prohibit it."],
    ["Encrypted, US-hosted", "Encrypted in transit and at rest. Nobody at Town can see your data by default."],
  ];
  return (
    <section className="grid gap-10 rounded-card border border-line bg-surface p-6 md:grid-cols-[1fr_1.4fr] md:p-10">
      <div>
        <SectionHead eyebrow="The controls" title="An AI assistant IT can approve" />
        <div className="mt-6 flex flex-wrap gap-2 text-sm">
          {["SOC 2 Type 2", "CASA Tier 2", "Public DPA", "Public subprocessors"].map((b) => (
            <span key={b} className="rounded-control border border-line-strong px-3 py-1.5 font-medium">{b}</span>
          ))}
        </div>
        {p.sec === "yes" && (
          <p className="mt-6 rounded-card bg-butter p-4 text-[15px]">
            <strong className="font-medium">Security review?</strong> SOC 2 reports, the latest pen test and the CASA Tier 2 report are in the{" "}
            <a href={`${TOWN}/trust`} className="underline underline-offset-2" target="_blank" rel="noreferrer">Trust Center</a> under NDA.
          </p>
        )}
        {p.ai === "most" && (
          <p className="mt-6 rounded-card bg-butter p-4 text-[15px]">
            Most of this team already uses AI on personal accounts IT can&apos;t see. Town brings that work into an account you control.
          </p>
        )}
        <img src="/town/for-business/powerful-enough/building-courthouse.webp" alt="" aria-hidden className="mt-8 hidden h-44 w-auto md:block" />
      </div>
      <ul className="grid gap-x-6 gap-y-5 sm:grid-cols-2">
        {items.map(([t, b]) => (
          <li key={t}>
            <p className="flex items-center gap-2 font-medium"><Check className="text-grass" />{t}</p>
            <p className="mt-1 pl-6 text-[15px] text-ink-700">{b}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}

function FinanceSection({ p, est }: { p: PlanInput; est: Estimate }) {
  const plan = est.plan === "enterprise" ? null : PLANS[est.plan];
  return (
    <section>
      <SectionHead
        eyebrow="The numbers"
        title="One bill, pooled credits, no surprises"
        sub="Your team shares one pool of credits. Admins see spend by routine and by person, and can cap overage each month."
      />
      <div className="mt-8 grid gap-4 md:grid-cols-[1.3fr_1fr]">
        <div className="rounded-card border border-line bg-surface p-6">
          <div className="flex items-baseline justify-between">
            <p className="font-slab text-2xl font-light">{planName(est.plan)}</p>
            <p className="text-sm text-muted">Recommended for {p.size} seats</p>
          </div>
          {plan ? (
            <table className="mt-5 w-full text-[15px]">
              <tbody className="divide-y divide-line">
                <Row k="Per seat (billed annually)" v={`${usd(plan.annual)}/mo`} />
                <Row k="Per seat (billed monthly)" v={`${usd(plan.monthly)}/mo`} />
                <Row k={`${p.size} seats, annual`} v={`${usd(plan.annual * p.size)}/mo`} />
                <Row k="Shared credit pool" v={`${fmt(est.pool)}/mo`} />
                <Row k="Estimated usage" v={`${fmt(est.creditsPerSeat * p.size)}/mo`} />
                {est.overage > 0 && <Row k={`Estimated overage at $${plan.overage}/credit`} v={`${usd(est.overage)}/mo`} />}
                <Row k="Estimated total" v={`${usd(est.monthlyTotal!)}/mo`} strong />
              </tbody>
            </table>
          ) : (
            <p className="mt-4 text-ink-700">
              At {p.size} seats{p.sec === "yes" ? " with a security review" : ""}, Enterprise gets you custom rates, a credit pool sized to your usage, dedicated support and a security review.
            </p>
          )}
        </div>
        <div className="flex flex-col justify-between rounded-card bg-butter p-6">
          <div>
            <p className="font-hand text-2xl">what it gives back</p>
            <p className="mt-2 font-slab text-4xl font-light tabular-nums">~{fmt(est.teamHours)} hrs</p>
            <p className="text-ink-700">a month across the team, about {est.fte} people&apos;s worth of time.</p>
          </div>
          <ul className="mt-6 space-y-2 text-[15px]">
            {["No seat minimum", "Overage off until you turn it on", "Monthly cap with a live tally"].map((t) => (
              <li key={t} className="flex items-center gap-2"><Check className="text-grass" />{t}</li>
            ))}
          </ul>
        </div>
      </div>
      <p className="mt-3 text-xs text-muted">
        Pricing from town.com/pricing (Dec 2026). Usage and time savings are estimates from typical routine cadence; yours will vary.
      </p>
    </section>
  );
}

function Row({ k, v, strong }: { k: string; v: string; strong?: boolean }) {
  return (
    <tr>
      <td className={`py-2.5 ${strong ? "font-medium" : "text-ink-700"}`}>{k}</td>
      <td className={`py-2.5 text-right tabular-nums ${strong ? "font-slab text-lg font-light" : ""}`}>{v}</td>
    </tr>
  );
}

const OBJECTIONS = {
  subs: ["“Our team already has AI subscriptions.”", "Each person works alone and re-explains context every time. Townies learn each person's work from connected tools and work together across the team."],
  build: ["“We can build this ourselves with agents.”", "Then someone maintains prompts and servers, and it stays with one power user. Town needs no setup, runs in the cloud, and workflows are shareable."],
  labs: ["“The big AI labs are launching assistants.”", "Built to sell their models. Town is model neutral, has no seat minimum, and is exclusively for work."],
  bundled: ["“AI comes bundled with our email and docs.”", "It only helps inside its own apps. Town works across email, calendar, docs and the other services you use."],
  later: ["“We'll figure out AI later.”", "AI spreads anyway, on personal accounts nobody can see. Keep, share and control the workflows your best people already use."],
} as const;

function ObjectionsSection({ p }: { p: PlanInput }) {
  const keys: (keyof typeof OBJECTIONS)[] =
    p.ai === "most" ? ["later", "subs"] : p.ai === "none" ? ["bundled", "labs"] : ["subs", "build"];
  return (
    <section>
      <SectionHead eyebrow="But we already…" title="The questions your team will ask" />
      <ul className="mt-8 grid gap-4 md:grid-cols-2">
        {keys.map((k) => (
          <li key={k} className="rounded-card border border-line bg-surface p-6">
            <p className="font-slab text-xl font-light">{OBJECTIONS[k][0]}</p>
            <p className="mt-2 text-ink-700">{OBJECTIONS[k][1]}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}

