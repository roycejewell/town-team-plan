import type { Metadata } from "next";
import { Suspense } from "react";
import { SalesForm } from "@/components/SalesForm";
import { Exposure, TrackOnMount } from "@/components/Track";
import { Check, Eyebrow } from "@/components/ui";
import { getExperiment } from "@/lib/experiments.server";
import { parsePlan, toQuery } from "@/lib/plan";

export const metadata: Metadata = { title: "Talk to Sales" };
type SP = Promise<Record<string, string | string[] | undefined>>;

async function Form({ searchParams }: { searchParams: SP }) {
  const sp = await searchParams;
  const exp = await getExperiment("sales_form_prefill");
  const p = parsePlan(sp);
  const prefill = p && exp.get("prefill", false)
    ? { team: p.team, dept: p.dept.id, size: p.size, when: p.when, sec: p.sec === "unsure" ? undefined : p.sec, query: toQuery(p) }
    : null;
  return (
    <>
      {p && <Exposure name={exp.name} variant={exp.variant} />}
      <SalesForm prefill={prefill} variant={p ? exp.variant : "n/a (no plan)"} />
    </>
  );
}

export default function ContactSales({ searchParams }: { searchParams: SP }) {
  return (
    <div className="mx-auto grid max-w-6xl gap-12 px-5 py-16 md:grid-cols-[1fr_1.3fr]">
      <TrackOnMount name="page_viewed" props={{ path: "/contact-sales" }} />
      <div>
        <Eyebrow>Enterprise</Eyebrow>
        <h1 className="mt-3 font-slab text-5xl leading-tight font-medium">Talk to sales</h1>
        <p className="mt-4 text-lg text-ink-700">Tell us a bit about your team and we&apos;ll route you to the right next step, usually within one business day.</p>
        <ul className="mt-8 space-y-3 text-[15px]">
          {["SOC 2 Type 2 compliant", "No action without approval", "No model training", "Encrypted in transit and at rest"].map((t) => (
            <li key={t} className="flex items-center gap-2"><Check className="text-grass" />{t}</li>
          ))}
        </ul>
      </div>
      <Suspense fallback={<div className="h-[560px] rounded-3xl border border-line bg-surface" />}>
        <Form searchParams={searchParams} />
      </Suspense>
    </div>
  );
}
