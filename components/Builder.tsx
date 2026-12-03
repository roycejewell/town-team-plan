"use client";
/* eslint-disable @next/next/no-img-element */
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import { AI_USAGE, DEPARTMENTS, IDP, ROUTINES, SECURITY, TIMELINE, TOOLS, getDept, toolLogo, type DeptId, type ToolId } from "@/lib/data";
import { estimate, fmt, parsePlan, planName, planQuery, recommend } from "@/lib/plan";
import { track } from "@/lib/track";
import { rememberPlan } from "./ITEmail";
import { TownieLineup } from "./Townies";
import { Arrow, Check, btn } from "./ui";

type Answers = {
  team: string;
  dept: DeptId | "";
  size: number;
  jobs: string[];
  tools: ToolId[];
  ai: string;
  sec: string;
  idp: string;
  when: string;
};

const STEPS = ["Team", "Work", "Rollout"] as const;
const SIZE_PRESETS = [5, 10, 25, 50, 100];

/** Tools most relevant to a department: everything its routines touch, by frequency. */
function toolsFor(dept?: DeptId | "") {
  const d = getDept(dept);
  if (!d) return Object.keys(TOOLS) as ToolId[];
  const count = new Map<ToolId, number>();
  d.defaultTools.forEach((t) => count.set(t, 100));
  d.jobs.flatMap((j) => j.routines).forEach((s) => ROUTINES[s].tools.forEach((t) => count.set(t, (count.get(t) ?? 0) + 1)));
  return [...count.entries()].sort((a, b) => b[1] - a[1]).map(([t]) => t);
}

export function Builder() {
  const router = useRouter();
  const sp = useSearchParams();
  const src = sp.get("src") ?? "direct";
  const initialDept = (getDept(sp.get("d"))?.id ?? "") as DeptId | "";

  const [step, setStep] = useState(0);
  const [a, setA] = useState<Answers>({
    team: "",
    dept: initialDept,
    size: 12,
    jobs: [],
    tools: initialDept ? getDept(initialDept)!.defaultTools : [],
    ai: "some",
    sec: "unsure",
    idp: "google",
    when: "quarter",
  });
  const [showAllTools, setShowAllTools] = useState(false);
  const [building, setBuilding] = useState(false);
  const [error, setError] = useState("");
  const headingRef = useRef<HTMLHeadingElement>(null);
  const stepStart = useRef(0);
  const started = useRef(false);

  useEffect(() => {
    stepStart.current = performance.now();
    if (!started.current) {
      started.current = true;
      track("builder_started", { src, department: initialDept || undefined });
    } else {
      headingRef.current?.focus();
    }
  }, [step, src, initialDept]);

  const set = <K extends keyof Answers>(k: K, v: Answers[K]) => { setError(""); setA((x) => ({ ...x, [k]: v })); };

  const chooseDept = (id: DeptId) => {
    const d = getDept(id)!;
    setError("");
    setA((x) => ({ ...x, dept: id, jobs: x.dept === id ? x.jobs : [], tools: x.dept === id ? x.tools : d.defaultTools }));
  };

  const toggle = <T extends string>(list: T[], v: T, max = Infinity) =>
    list.includes(v) ? list.filter((x) => x !== v) : list.length >= max ? list : [...list, v];

  // Live preview, from the same pure functions the plan page uses.
  const query = useMemo(() => planQuery({ ...a, dept: a.dept || undefined } as never), [a]);
  const preview = useMemo(() => {
    const p = parsePlan(Object.fromEntries(new URLSearchParams(query)));
    if (!p) return null;
    const routines = recommend(p);
    return { p, routines, est: estimate(p, routines) };
  }, [query]);

  const next = () => {
    if (step === 0 && !a.dept) return setError("Pick the team this plan is for.");
    if (step === 1 && a.jobs.length === 0) return setError("Pick at least one job to hand off.");
    track("builder_step_completed", { step: (step + 1) as 1 | 2 | 3, ms_on_step: Math.round(performance.now() - stepStart.current) });
    if (step < 2) return setStep(step + 1);

    if (!preview) return;
    setBuilding(true);
    track("plan_generated", {
      department: preview.p.dept.id,
      team_size: preview.p.size,
      plan: preview.est.plan,
      routines: preview.routines.map((r) => r.slug),
    });
    rememberPlan(query, preview.p.team);
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    setTimeout(() => router.push(`/plan?${query}&new=1`), reduce ? 0 : 1100);
  };

  const dept = getDept(a.dept);
  const toolList = toolsFor(a.dept);
  const visibleTools = showAllTools ? toolList : toolList.slice(0, 16);

  if (building && preview) {
    return (
      <div className="mx-auto flex min-h-[70vh] max-w-xl flex-col items-center justify-center px-5 text-center" role="status">
        <TownieLineup names={[preview.p.dept.townie, "min", "bud", "olive"].slice(0, Math.min(4, preview.p.size))} height={140} />
        <p className="mt-8 font-slab text-3xl font-medium">Building {preview.p.team}&apos;s plan…</p>
        <p className="mt-2 text-muted">Matching {fmt(Object.keys(ROUTINES).length)} routines to your tools.</p>
      </div>
    );
  }

  return (
    <div className="mx-auto grid max-w-6xl gap-10 px-5 py-12 lg:grid-cols-[1.25fr_1fr]">
      <form
        onSubmit={(e) => { e.preventDefault(); next(); }}
        className="min-w-0"
        aria-describedby={error ? "builder-error" : undefined}
      >
        {/* Progress */}
        <ol className="flex items-center gap-2 text-sm" aria-label="Progress">
          {STEPS.map((s, i) => (
            <li key={s} className="flex flex-1 flex-col gap-2" aria-current={i === step ? "step" : undefined}>
              <span className={`h-1 rounded-full transition-colors duration-300 ${i <= step ? "bg-ink" : "bg-ink/10"}`} />
              <span className={i === step ? "font-medium" : "text-muted"}>{i + 1}. {s}</span>
            </li>
          ))}
        </ol>

        <div key={step} className="animate-rise mt-10">
          {step === 0 && (
            <fieldset>
              <legend className="contents">
                <h1 ref={headingRef} tabIndex={-1} className="font-slab text-4xl font-medium outline-none">Who&apos;s the plan for?</h1>
              </legend>
              <p className="mt-2 text-lg text-ink-700">Tell us about your team. Your Townies will take it from there.</p>

              <label className="mt-8 block">
                <span className="text-sm font-medium">Team name <span className="font-normal text-muted">(optional)</span></span>
                <input
                  value={a.team}
                  onChange={(e) => set("team", e.target.value.slice(0, 40))}
                  placeholder="Acme Sales"
                  className="mt-2 h-12 w-full rounded-2xl border border-line-strong bg-surface px-4 text-[16px] outline-none focus:border-ink"
                />
              </label>

              <p className="mt-8 text-sm font-medium" id="dept-label">Department</p>
              <div role="radiogroup" aria-labelledby="dept-label" className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-4">
                {DEPARTMENTS.map((d) => {
                  const on = a.dept === d.id;
                  return (
                    <label
                      key={d.id}
                      className={`relative flex cursor-pointer flex-col items-center rounded-2xl border p-3 pb-3 text-center transition-all has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-bluebell ${
                        on ? "border-ink bg-surface shadow-[0_0_0_1px_var(--sem-text)]" : "border-line bg-surface hover:border-ink/30"
                      }`}
                    >
                      <input type="radio" name="dept" value={d.id} checked={on} onChange={() => chooseDept(d.id)} className="sr-only" />
                      <span className="flex h-20 w-full items-end justify-center rounded-xl" style={{ background: d.wash }}>
                        <img src={`/town/home/townies/${d.townie}.webp`} alt="" className="h-[72px] w-auto" />
                      </span>
                      <span className="mt-2 text-[14px] leading-tight font-medium">{d.name}</span>
                    </label>
                  );
                })}
              </div>

              <div className="mt-8">
                <label htmlFor="size" className="text-sm font-medium">How many people would use Town?</label>
                <div className="mt-2 flex flex-wrap items-center gap-2">
                  <div className="flex h-12 items-center rounded-2xl border border-line-strong bg-surface">
                    <button type="button" onClick={() => set("size", Math.max(2, a.size - 1))} className="h-full px-4 text-lg" aria-label="Fewer people">−</button>
                    <input
                      id="size"
                      inputMode="numeric"
                      value={a.size}
                      onChange={(e) => set("size", Math.min(500, Math.max(0, parseInt(e.target.value.replace(/\D/g, ""), 10) || 0)))}
                      onBlur={() => set("size", Math.max(2, a.size))}
                      className="w-14 bg-transparent text-center text-[16px] font-medium tabular-nums outline-none"
                    />
                    <button type="button" onClick={() => set("size", Math.min(500, a.size + 1))} className="h-full px-4 text-lg" aria-label="More people">+</button>
                  </div>
                  {SIZE_PRESETS.map((n) => (
                    <button
                      type="button"
                      key={n}
                      onClick={() => set("size", n)}
                      aria-pressed={a.size === n}
                      className={`h-10 rounded-full border px-4 text-sm tabular-nums ${a.size === n ? "border-ink bg-ink text-white" : "border-line-strong bg-surface hover:border-ink/40"}`}
                    >
                      {n}
                    </button>
                  ))}
                </div>
              </div>
            </fieldset>
          )}

          {step === 1 && dept && (
            <fieldset>
              <legend className="contents">
                <h1 ref={headingRef} tabIndex={-1} className="font-slab text-4xl font-medium outline-none">What should Townies take off your plate?</h1>
              </legend>
              <p className="mt-2 text-lg text-ink-700">Pick up to three. We&apos;ll match routines from Town&apos;s library.</p>

              <div className="mt-8 flex flex-wrap gap-2">
                {dept.jobs.map((j) => {
                  const on = a.jobs.includes(j.id);
                  const full = !on && a.jobs.length >= 3;
                  return (
                    <label
                      key={j.id}
                      className={`inline-flex cursor-pointer items-center gap-2 rounded-full border px-4 py-2.5 text-[15px] transition-colors has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-bluebell ${
                        on ? "border-ink bg-ink text-white" : full ? "border-line text-faint" : "border-line-strong bg-surface hover:border-ink/40"
                      }`}
                    >
                      <input type="checkbox" className="sr-only" checked={on} disabled={full} onChange={() => set("jobs", toggle(a.jobs, j.id, 3))} />
                      {on && <Check />}
                      {j.label}
                    </label>
                  );
                })}
              </div>

              <p className="mt-10 text-sm font-medium" id="tools-label">Tools your team uses</p>
              <p className="text-sm text-muted">We picked the usual ones for a {dept.team}. Adjust freely.</p>
              <div role="group" aria-labelledby="tools-label" className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4">
                {visibleTools.map((t) => {
                  const on = a.tools.includes(t);
                  return (
                    <label
                      key={t}
                      className={`flex cursor-pointer items-center gap-2.5 rounded-2xl border px-3 py-2.5 text-[14px] transition-colors has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-bluebell ${
                        on ? "border-ink bg-surface shadow-[0_0_0_1px_var(--sem-text)]" : "border-line bg-surface/60 text-ink-700 hover:border-ink/30"
                      }`}
                    >
                      <input type="checkbox" className="sr-only" checked={on} onChange={() => set("tools", toggle(a.tools, t))} />
                      <img src={toolLogo(t)} alt="" className="size-5 object-contain" />
                      <span className="truncate">{TOOLS[t].name}</span>
                      {on && <Check className="ml-auto" />}
                    </label>
                  );
                })}
              </div>
              {toolList.length > 16 && (
                <button type="button" onClick={() => setShowAllTools((v) => !v)} className="mt-3 text-sm text-muted underline underline-offset-2 hover:text-ink">
                  {showAllTools ? "Show fewer" : `Show all ${toolList.length}`}
                </button>
              )}

              <Segmented label="How does your team use AI today?" name="ai" options={AI_USAGE} value={a.ai} onChange={(v) => set("ai", v)} />
            </fieldset>
          )}

          {step === 2 && (
            <fieldset>
              <legend className="contents">
                <h1 ref={headingRef} tabIndex={-1} className="font-slab text-4xl font-medium outline-none">Last bit: the rollout.</h1>
              </legend>
              <p className="mt-2 text-lg text-ink-700">This shapes what IT and finance see first.</p>
              <Segmented label="Will this need a security or legal review?" name="sec" options={SECURITY} value={a.sec} onChange={(v) => set("sec", v)} />
              <Segmented label="Where does your team sign in?" name="idp" options={IDP} value={a.idp} onChange={(v) => set("idp", v)} />
              <Segmented label="How soon would you roll out?" name="when" options={TIMELINE} value={a.when} onChange={(v) => set("when", v)} />
            </fieldset>
          )}
        </div>

        <p id="builder-error" role="alert" className="mt-6 min-h-6 text-[15px] text-sun">{error}</p>

        <div className="sticky bottom-0 -mx-5 mt-2 flex items-center gap-3 border-t border-line bg-paper/90 px-5 py-4 backdrop-blur lg:static lg:mx-0 lg:border-0 lg:bg-transparent lg:px-0">
          {step > 0 && (
            <button type="button" onClick={() => setStep(step - 1)} className={btn({ variant: "ghost", size: "lg" })}>Back</button>
          )}
          <button type="submit" className={btn({ size: "lg", className: "ml-auto lg:ml-0" })}>
            {step < 2 ? "Continue" : "Build our plan"} <Arrow />
          </button>
        </div>
      </form>

      {/* Live preview */}
      <aside className="hidden lg:block" aria-label="Plan preview">
        <div className="sticky top-24 overflow-hidden rounded-3xl border border-line bg-surface">
          <div className="relative flex h-56 items-end justify-center overflow-hidden" style={{ background: dept?.wash ?? "var(--color-butter)" }}>
            {dept ? (
              <img key={dept.id} src={dept.building} alt="" className="animate-rise h-52 w-auto" />
            ) : (
              <p className="self-center font-hand text-2xl text-muted">pick a team →</p>
            )}
          </div>
          <div className="p-6">
            <p className="text-sm text-muted">Live preview</p>
            <p className="mt-1 font-slab text-2xl font-medium">{a.team || (dept ? `Your ${dept.team}` : "Your team")}</p>
            <p className="text-ink-700">{a.size} Townies, one for each teammate</p>
            {preview && (
              <>
                <dl className="mt-5 grid grid-cols-2 gap-3">
                  <div className="rounded-2xl bg-paper p-3">
                    <dt className="text-xs text-muted">Time back / person</dt>
                    <dd className="font-slab text-xl font-medium tabular-nums">{preview.est.hoursPerPerson[0]}–{preview.est.hoursPerPerson[1]} hrs/mo</dd>
                  </div>
                  <div className="rounded-2xl bg-paper p-3">
                    <dt className="text-xs text-muted">Plan</dt>
                    <dd className="font-slab text-xl font-medium">{planName(preview.est.plan)}</dd>
                  </div>
                </dl>
                <p className="mt-5 text-xs font-medium text-muted uppercase tracking-wider">Team routines</p>
                <ul className="mt-2 space-y-2">
                  {preview.routines.slice(0, 4).map((r) => (
                    <li key={r.slug} className="animate-rise flex items-center gap-2 text-[15px]">
                      <span className="size-1.5 rounded-full" style={{ background: dept?.accent }} />
                      {r.name}
                    </li>
                  ))}
                </ul>
              </>
            )}
          </div>
        </div>
      </aside>
    </div>
  );
}

function Segmented({
  label, name, options, value, onChange,
}: { label: string; name: string; options: readonly { id: string; label: string }[]; value: string; onChange: (v: string) => void }) {
  return (
    <div className="mt-8" role="radiogroup" aria-label={label}>
      <p className="text-sm font-medium">{label}</p>
      <div className="mt-2 flex flex-wrap gap-2">
        {options.map((o) => (
          <label
            key={o.id}
            className={`cursor-pointer rounded-full border px-4 py-2.5 text-[15px] transition-colors has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-bluebell ${
              value === o.id ? "border-ink bg-ink text-white" : "border-line-strong bg-surface hover:border-ink/40"
            }`}
          >
            <input type="radio" name={name} className="sr-only" checked={value === o.id} onChange={() => onChange(o.id)} />
            {o.label}
          </label>
        ))}
      </div>
    </div>
  );
}
