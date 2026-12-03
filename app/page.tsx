/* eslint-disable @next/next/no-img-element */
import Link from "next/link";
import { Suspense } from "react";
import { ITEmail } from "@/components/ITEmail";
import { Exposure, TrackLink, TrackOnMount } from "@/components/Track";
import { TownieLineup } from "@/components/Townies";
import { Arrow, Check, Eyebrow, btn } from "@/components/ui";
import { DEPARTMENTS } from "@/lib/data";
import { getExperiment } from "@/lib/experiments.server";

async function HeroCtas() {
  const exp = await getExperiment("business_hero_cta");
  return (
    <div className="flex flex-wrap items-center gap-3">
      <Exposure name={exp.name} variant={exp.variant} />
      <TrackLink
        href={exp.get("primaryHref", "/contact-sales") as "/contact-sales"}
        className={btn({ size: "lg" })}
        event={{ id: "hero_primary", surface: "business_hero", variant: exp.variant }}
      >
        {exp.get("primaryLabel", "Talk to Sales")}
        <Arrow />
      </TrackLink>
      <TrackLink
        href={exp.get("secondaryHref", "/build") as "/build"}
        className={btn({ size: "lg", variant: "secondary" })}
        event={{ id: "hero_secondary", surface: "business_hero", variant: exp.variant }}
      >
        {exp.get("secondaryLabel", "Sign up")}
      </TrackLink>
    </div>
  );
}

function HeroCtasFallback() {
  return (
    <div className="flex gap-3" aria-hidden>
      <div className="h-13 w-56 rounded-full bg-ink/10" />
      <div className="h-13 w-36 rounded-full bg-ink/5" />
    </div>
  );
}

async function ItModule() {
  const exp = await getExperiment("it_email_format");
  return (
    <>
      <Exposure name={exp.name} variant={exp.variant} />
      <ITEmail variant={exp.variant} />
    </>
  );
}

const AUDIENCES = [
  {
    who: "For your team lead",
    get: "The routines your team would run, and the hours they'd get back.",
    img: "/town/for-business/team-leads/building-crooked-house.webp",
  },
  {
    who: "For IT",
    get: "Approvals, roles, Town Sheriff, SOC 2 Type 2. What they control, up front.",
    img: "/town/for-business/powerful-enough/building-courthouse.webp",
  },
  {
    who: "For finance",
    get: "Seats, pooled credits and a monthly cap. The whole bill, before anyone asks.",
    img: "/town/home/illustrations/buildings/building-checklist.webp",
  },
];

export default function Home() {
  return (
    <>
      <TrackOnMount name="page_viewed" props={{ path: "/" }} />

      {/* Hero */}
      <section className="relative overflow-hidden">
        <img src="/town/home/illustrations/washes/wash.webp" alt="" aria-hidden className="pointer-events-none absolute -top-20 left-1/2 w-[1100px] max-w-none -translate-x-1/2 opacity-60" />
        <div className="relative mx-auto grid max-w-6xl items-center gap-12 px-5 pt-16 pb-10 md:grid-cols-[1.1fr_1fr] md:pt-24">
          <div className="animate-rise">
            <Eyebrow>Town for Business</Eyebrow>
            <h1 className="mt-4 font-slab text-[44px] leading-[1.05] font-medium tracking-tight text-balance md:text-[60px]">
              Your power users already use AI. Town gets your entire company there.
            </h1>
            <p className="mt-6 max-w-xl text-lg leading-relaxed text-ink-700">
              Everyone gets a Townie that learns how they work and does it. Townies share knowledge, skills and routines,
              so your team&apos;s best way of working becomes the company&apos;s.
            </p>
            <div className="mt-8">
              <Suspense fallback={<HeroCtasFallback />}>
                <HeroCtas />
              </Suspense>
            </div>
            <ul className="mt-6 flex flex-wrap gap-x-5 gap-y-2 text-sm text-muted">
              {["SOC 2 Type 2", "Training off by default", "No seat minimum"].map((t) => (
                <li key={t} className="flex items-center gap-1.5"><Check className="text-grass" />{t}</li>
              ))}
            </ul>
          </div>
          <div className="relative">
            <img src="/town/for-business/why-town/cobblestones-trail.webp" alt="" aria-hidden className="absolute inset-x-0 bottom-0 mx-auto w-[90%] opacity-70" />
            <TownieLineup names={["doug", "plum", "bo", "claus", "flip"]} height={210} className="relative" />
          </div>
        </div>
      </section>

      {/* The builder pitch */}
      <section className="mx-auto max-w-6xl px-5 py-20">
        <div className="grid gap-10 md:grid-cols-[1fr_1.2fr] md:items-end">
          <div>
            <Eyebrow>Bring Town to your team</Eyebrow>
            <h2 className="mt-3 font-slab text-4xl leading-tight font-medium text-balance">
              Make the case in 60 seconds. Everyone who has to say yes gets their own version.
            </h2>
          </div>
          <p className="text-lg leading-relaxed text-ink-700">
            Pick your team and the work you&apos;d hand off. You get a shareable plan: routines for your lead, controls for IT,
            the bill for finance. Forward one link and each person sees the part they care about.
          </p>
        </div>

        <ul className="mt-12 grid gap-4 md:grid-cols-3">
          {AUDIENCES.map((a) => (
            <li key={a.who} className="group rounded-3xl border border-line bg-surface p-6">
              <img src={a.img} alt="" aria-hidden className="mx-auto h-36 w-auto transition-transform duration-300 ease-town group-hover:-translate-y-1" />
              <p className="mt-4 font-slab text-xl font-medium">{a.who}</p>
              <p className="mt-2 text-ink-700">{a.get}</p>
            </li>
          ))}
        </ul>

        <div className="mt-12">
          <p className="text-sm font-medium text-muted">Start with your team</p>
          <ul className="mt-3 flex flex-wrap gap-2">
            {DEPARTMENTS.map((d) => (
              <li key={d.id}>
                <TrackLink
                  href={`/build?d=${d.id}&src=home_dept`}
                  event={{ id: `dept_${d.id}`, surface: "home_departments" }}
                  className="inline-flex items-center gap-2 rounded-full border border-line-strong bg-surface py-1.5 pr-4 pl-1.5 text-[15px] transition-colors hover:border-ink/40"
                >
                  <span className="size-7 rounded-full" style={{ background: d.wash }}>
                    <img src={`/town/home/townies/${d.townie}.webp`} alt="" className="mx-auto h-7 w-auto" />
                  </span>
                  {d.name}
                </TrackLink>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Send this to IT */}
      <section className="border-y border-line bg-surface/60">
        <div className="mx-auto grid max-w-6xl gap-12 px-5 py-20 md:grid-cols-[1fr_1.15fr] md:items-center">
          <div>
            <Eyebrow>Get your team on Town</Eyebrow>
            <h2 className="mt-3 font-slab text-4xl leading-tight font-medium text-balance">Send this to IT</h2>
            <p className="mt-4 text-lg leading-relaxed text-ink-700">
              Most Town for Business deals start with one person who loves their Townie. This is their moment, so give them
              more than a template. The email links to a plan built for their team, opened straight to the IT view.
            </p>
            <img src="/town/home/illustrations/townies/townie-pen-bow.webp" alt="" aria-hidden className="mt-8 hidden h-40 w-auto md:block" />
          </div>
          <Suspense fallback={<div className="h-[520px] rounded-3xl border border-line bg-surface" />}>
            <ItModule />
          </Suspense>
        </div>
      </section>

      {/* Closing */}
      <section className="mx-auto max-w-6xl px-5 pt-24 text-center">
        <img src="/town/home/illustrations/townies/townie-queen-megaphone.webp" alt="" aria-hidden className="mx-auto h-40 w-auto" />
        <h2 className="mx-auto mt-6 max-w-2xl font-slab text-4xl leading-tight font-medium text-balance">
          One person&apos;s best work becomes your team&apos;s.
        </h2>
        <div className="mt-8 flex justify-center gap-3">
          <TrackLink href="/build?src=footer_cta" className={btn({ size: "lg" })} event={{ id: "footer_build", surface: "home_footer" }}>
            Build your team&apos;s plan <Arrow />
          </TrackLink>
          <Link href="/contact-sales?src=footer_cta" className={btn({ size: "lg", variant: "secondary" })}>Talk to Sales</Link>
        </div>
      </section>
    </>
  );
}
