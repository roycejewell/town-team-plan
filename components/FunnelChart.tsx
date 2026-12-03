"use client";
import { useState } from "react";

// ILLUSTRATIVE numbers — not real data. Per 10,000 home visitors, by hero copy arm.
const STAGES = [
  { stage: "Visit home", control: 10000, variant: 10000 },
  { stage: "Start the builder", control: 1450, variant: 1900 },
  { stage: "Build a plan", control: 820, variant: 1100 },
  { stage: "Forward the plan", control: 300, variant: 410 },
  { stage: "Forwarded views", control: 520, variant: 700 },
  { stage: "Team started on Town", control: 95, variant: 128 },
];
const SERIES = [
  { key: "control", label: "team_pitch headline", color: "#4569a5" },
  { key: "variant", label: "make_the_case headline", color: "#d95b31" },
] as const;

export function FunnelChart() {
  const [hover, setHover] = useState<string | null>(null);
  // Visits dwarf everything else, so bars after the first stage share their own scale.
  const max = Math.max(...STAGES.slice(1).flatMap((s) => [s.control, s.variant]));

  return (
    <figure className="rounded-card border border-line bg-surface p-6">
      <figcaption className="flex flex-wrap items-baseline justify-between gap-2">
        <span className="font-slab text-xl font-light">Champion funnel, per 10,000 visitors</span>
        <span className="rounded-control bg-butter px-2.5 py-1 text-xs font-medium">Illustrative, not real data</span>
      </figcaption>
      <ul className="mt-4 flex flex-wrap gap-4 text-sm text-ink-700" aria-label="Legend">
        {SERIES.map((s) => (
          <li key={s.key} className="flex items-center gap-2">
            <span className="size-2.5 rounded-sm" style={{ background: s.color }} aria-hidden />
            {s.label}
          </li>
        ))}
      </ul>
      <div className="mt-6 space-y-5" role="img" aria-label="Illustrative funnel comparing control and variant; see table below">
        {STAGES.slice(1).map((s, i, arr) => (
          <div key={s.stage}>
            <p className="text-sm text-ink-700">{s.stage}</p>
            <div className="mt-1.5 flex flex-col gap-[2px]">
              {SERIES.map((ser) => {
                const v = s[ser.key];
                const id = `${s.stage}-${ser.key}`;
                const last = i === arr.length - 1;
                return (
                  <div
                    key={ser.key}
                    className="group relative flex h-5 items-center"
                    onMouseEnter={() => setHover(id)}
                    onMouseLeave={() => setHover(null)}
                  >
                    <div
                      className="h-3 rounded-r-[4px] transition-opacity"
                      style={{ width: `${Math.max(v ? 0.6 : 0, (v / max) * 100)}%`, background: ser.color, opacity: hover && hover !== id ? 0.45 : 1 }}
                    />
                    {v === 0 && <span className="text-xs text-muted">n/a</span>}
                    {last && v > 0 && <span className="ml-2 text-sm font-medium tabular-nums">{v}</span>}
                    {hover === id && (
                      <span className="pointer-events-none absolute -top-9 left-0 z-10 rounded-lg bg-ink px-2.5 py-1.5 text-xs whitespace-nowrap text-white shadow-lg">
                        {ser.label}: {v.toLocaleString()} ({((v / 10000) * 100).toFixed(1)}% of visitors)
                      </span>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        ))}
      </div>
      <details className="mt-6 text-sm">
        <summary className="cursor-pointer text-muted hover:text-ink">Show as table</summary>
        <table className="mt-3 w-full tabular-nums">
          <thead><tr className="text-left text-muted"><th className="py-1 font-normal">Stage</th><th className="py-1 text-right font-normal">Control</th><th className="py-1 text-right font-normal">Variant</th></tr></thead>
          <tbody className="divide-y divide-line">
            {STAGES.map((s) => (
              <tr key={s.stage}><td className="py-1.5">{s.stage}</td><td className="text-right">{s.control.toLocaleString()}</td><td className="text-right">{s.variant.toLocaleString()}</td></tr>
            ))}
          </tbody>
        </table>
      </details>
    </figure>
  );
}
