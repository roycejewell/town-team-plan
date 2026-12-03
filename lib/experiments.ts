/**
 * Experiment config — the one file marketing edits to launch a test.
 * Shape mirrors Statsig: each experiment has named variants with parameters,
 * read on the server with `getExperiment(name).get(param, fallback)`.
 *
 * To launch a test:
 *   1. Add an entry below (name, hypothesis, metric, variants + params).
 *   2. Read its params where the UI renders: `(await getExperiment("x")).get("label", "…")`.
 *   3. Drop <Exposure name="x" variant={exp.variant} /> next to it.
 *   4. Ship. Users are split 50/50 by a stable cookie; QA with ?exp_x=variant.
 */
type ExperimentConfig = {
  hypothesis: string;
  metric: string;
  variants: Record<string, Record<string, string | boolean>>;
};

export const EXPERIMENTS = {
  home_hero_copy: {
    hypothesis: "Framing the builder as 'make the case' (a job the champion already has) starts more plans than a generic team pitch.",
    metric: "Builder starts per home visitor",
    variants: {
      make_the_case: {
        headline: "Get your team on Town. Make the case in 60 seconds.",
        sub: "Build a plan for your team, then forward one link. Your lead, IT and finance each get the version written for them.",
      },
      team_pitch: {
        headline: "Every teammate gets a Townie. Here's the plan for yours.",
        sub: "Pick your team and the work to hand off. Get a shareable plan with the routines, the controls and the cost.",
      },
    },
  },
  plan_primary_cta: {
    hypothesis: "Making 'Forward this plan' the primary action on the plan page grows forwarded views without hurting Team starts.",
    metric: "Forwarded views per plan (guardrail: Team Free starts)",
    variants: {
      start: { primary: "start" },
      forward: { primary: "forward" },
    },
  },
} satisfies Record<string, ExperimentConfig>;

export type ExperimentName = keyof typeof EXPERIMENTS;
export type VariantOf<N extends ExperimentName> = keyof (typeof EXPERIMENTS)[N]["variants"] & string;

export const UID_COOKIE = "tt_uid";
export const overrideCookie = (name: string) => `exp_${name}`;

/** FNV-1a — stable, fast, good enough for bucketing. */
export function hash(s: string) {
  let h = 0x811c9dc5;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return h >>> 0;
}

export function assign<N extends ExperimentName>(name: N, uid: string, override?: string): VariantOf<N> {
  const variants = Object.keys(EXPERIMENTS[name].variants) as VariantOf<N>[];
  if (override && (variants as string[]).includes(override)) return override as VariantOf<N>;
  return variants[hash(`${uid}:${name}`) % variants.length];
}
