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
  business_hero_cta: {
    hypothesis: "Leading with a self-serve plan builder converts more /business visitors than leading with sales.",
    metric: "Business conversions per /business visitor",
    variants: {
      control: { primaryLabel: "Talk to Sales", primaryHref: "/contact-sales?src=hero", secondaryLabel: "Sign up", secondaryHref: "https://www.town.com/sign-up" },
      build: { primaryLabel: "Build your team's plan", primaryHref: "/build?src=hero", secondaryLabel: "Talk to Sales", secondaryHref: "/contact-sales?src=hero" },
    },
  },
  it_email_format: {
    hypothesis: "An IT email that links to a team-specific plan gets more approvals than the static template.",
    metric: "IT emails sent → forwarded plan views",
    variants: {
      static: { linkPlan: false },
      plan_link: { linkPlan: true },
    },
  },
  sales_form_prefill: {
    hypothesis: "Prefilling the sales form from the plan raises completion without lowering lead quality.",
    metric: "Sales form completion (guardrail: SQL rate)",
    variants: {
      full: { prefill: false },
      prefilled: { prefill: true },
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
