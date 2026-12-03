"use client";
import Link from "next/link";
import { useState } from "react";
import { sizeBucket } from "@/lib/data";
import { track } from "@/lib/track";
import { btn } from "./ui";

type Prefill = { team?: string; dept?: string; size?: number; when?: string; sec?: string; query?: string } | null;

const BUCKETS = ["1-4", "5-10", "11-50", "51-100", "101+"];
const NEEDS = [["rollout", "Company/team rollout"], ["evaluating", "Evaluating for my team"], ["personal", "Personal use"], ["exploring", "Just exploring"]];
const WHEN = [["month", "ASAP — this month"], ["quarter", "This quarter"], ["year", "Later this year"], ["research", "No timeline / just researching"]];

const field = "mt-1.5 h-12 w-full rounded-2xl border border-line-strong bg-surface px-4 text-[16px] outline-none focus:border-ink";

export function SalesForm({ prefill, variant }: { prefill: Prefill; variant: string }) {
  const on = !!prefill;
  const [done, setDone] = useState(false);

  if (done) {
    return (
      <div className="animate-rise rounded-3xl border border-line bg-surface p-10 text-center" role="status">
        <p className="font-slab text-3xl font-medium">Thanks, we&apos;ll be in touch.</p>
        <p className="mt-2 text-ink-700">(Concept demo: nothing was sent. Check the growth toolbar for the event.)</p>
        <Link href="/" className={btn({ variant: "secondary", className: "mt-6" })}>Back home</Link>
      </div>
    );
  }

  return (
    <form
      className="rounded-3xl border border-line bg-surface p-6 md:p-8"
      onSubmit={(e) => {
        e.preventDefault();
        const f = new FormData(e.currentTarget);
        track("sales_form_submitted", { prefilled: on, size_bucket: String(f.get("size")), timeline: String(f.get("when") || "") || undefined });
        setDone(true);
      }}
    >
      {on && (
        <div className="mb-6 flex items-start gap-3 rounded-2xl bg-butter p-4 text-[15px]">
          <span className="font-hand text-2xl leading-none">psst</span>
          <p>
            We filled this in from <strong className="font-medium">{prefill!.team}&apos;s plan</strong>, so sales will bring it to the call.{" "}
            {prefill!.query && <Link href={`/plan?${prefill!.query}`} className="underline underline-offset-2">View plan</Link>}
          </p>
        </div>
      )}
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="sm:col-span-2"><span className="text-sm font-medium">Work email *</span><input required type="email" name="email" className={field} autoComplete="email" /></label>
        <label><span className="text-sm font-medium">First name *</span><input required name="first" className={field} autoComplete="given-name" /></label>
        <label><span className="text-sm font-medium">Last name *</span><input required name="last" className={field} autoComplete="family-name" /></label>
        {!on && <label className="sm:col-span-2"><span className="text-sm font-medium">Company *</span><input required name="company" className={field} autoComplete="organization" /></label>}
        <label>
          <span className="text-sm font-medium">How many people would use Town? *</span>
          <select required name="size" defaultValue={on && prefill!.size ? sizeBucket(prefill!.size) : ""} className={field}>
            <option value="" disabled>Select a team size</option>
            {BUCKETS.map((b) => <option key={b}>{b}</option>)}
          </select>
        </label>
        <label>
          <span className="text-sm font-medium">What best describes your need?</span>
          <select name="need" defaultValue={on ? "rollout" : ""} className={field}>
            <option value="">Select one (optional)</option>
            {NEEDS.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
          </select>
        </label>
        <fieldset className="sm:col-span-2">
          <legend className="text-sm font-medium">Do you need a security, compliance, or legal review? *</legend>
          <div className="mt-2 flex gap-2">
            {["yes", "no"].map((v) => (
              <label key={v} className="cursor-pointer rounded-full border border-line-strong px-5 py-2 capitalize has-[:checked]:border-ink has-[:checked]:bg-ink has-[:checked]:text-white has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-bluebell">
                <input type="radio" name="sec" value={v} required defaultChecked={on && prefill!.sec === v} className="sr-only" />
                {v}
              </label>
            ))}
          </div>
        </fieldset>
        <label className="sm:col-span-2">
          <span className="text-sm font-medium">How soon are you looking to roll out?</span>
          <select name="when" defaultValue={on ? prefill!.when : ""} className={field}>
            <option value="">Select one (optional)</option>
            {WHEN.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
          </select>
        </label>
      </div>
      <button type="submit" className={btn({ size: "lg", className: "mt-8 w-full sm:w-auto" })}>Submit</button>
      <p className="mt-3 font-mono text-[11px] text-muted">sales_form_prefill: {variant}</p>
    </form>
  );
}
