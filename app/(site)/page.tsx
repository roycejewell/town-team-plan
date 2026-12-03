/* eslint-disable @next/next/no-img-element */
import { Suspense } from "react";
import { Exposure, TrackLink, TrackOnMount } from "@/components/Track";
import { TownieLineup } from "@/components/Townies";
import { Arrow, Eyebrow, btn } from "@/components/ui";
import { getExperiment } from "@/lib/experiments.server";

const DEFAULT = {
  headline: "Get your team on Town. Make the case in 60 seconds.",
  sub: "Build a plan for your team, then forward one link. Your lead, IT and finance each get the version written for them.",
};

async function HeroCopy() {
  const exp = await getExperiment("home_hero_copy");
  return (
    <>
      <Exposure name={exp.name} variant={exp.variant} />
      <h1 className="mt-4 font-slab text-[44px] leading-[1.05] font-light tracking-tight text-balance md:text-[64px]">
        {exp.get("headline", DEFAULT.headline)}
      </h1>
      <p className="mt-6 max-w-xl text-lg leading-relaxed text-ink-700 md:text-xl">{exp.get("sub", DEFAULT.sub)}</p>
      <TrackLink
        href="/build?src=home"
        className={btn({ size: "lg", className: "mt-10" })}
        event={{ id: "home_build", surface: "home_hero", variant: exp.variant }}
      >
        Build your team&apos;s plan <Arrow />
      </TrackLink>
    </>
  );
}

function HeroFallback() {
  return (
    <div aria-hidden>
      <div className="mt-4 h-[200px] max-w-xl rounded-card bg-ink/5" />
      <div className="mt-10 h-13 w-60 rounded-control bg-ink/10" />
    </div>
  );
}

const STEPS = ["Pick your team and the work to hand off", "Get a plan with routines, controls and cost", "Forward it. Everyone sees their version"];

export default function Home() {
  return (
    <section className="relative flex flex-1 items-center overflow-hidden">
      <TrackOnMount name="page_viewed" props={{ path: "/" }} />
      <img
        src="/town/home/illustrations/washes/wash.webp"
        alt=""
        aria-hidden
        className="pointer-events-none absolute -top-24 left-1/2 w-[1200px] max-w-none -translate-x-1/2 opacity-60"
      />
      <div className="relative mx-auto grid w-full max-w-6xl items-center gap-12 px-5 py-16 md:grid-cols-[1.15fr_1fr]">
        <div className="animate-rise">
          <Eyebrow>Town for Business</Eyebrow>
          <Suspense fallback={<HeroFallback />}>
            <HeroCopy />
          </Suspense>
          <ol className="mt-12 grid max-w-xl gap-4 text-[15px] text-ink-700 sm:grid-cols-3">
            {STEPS.map((s, i) => (
              <li key={s} className="flex gap-2.5">
                <span className="font-hand text-2xl leading-none text-sun">{i + 1}</span>
                <span className="leading-snug">{s}</span>
              </li>
            ))}
          </ol>
        </div>
        <div className="relative hidden md:block">
          <img
            src="/town/for-business/why-town/cobblestones-trail.webp"
            alt=""
            aria-hidden
            className="absolute inset-x-0 bottom-0 mx-auto w-[90%] opacity-70"
          />
          <TownieLineup names={["doug", "plum", "bo", "claus", "flip"]} height={230} className="relative" />
        </div>
      </div>
    </section>
  );
}
