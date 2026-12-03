import {
  AI_USAGE, ASSUMPTIONS, DEPARTMENTS, FOUNDATION, IDP, PLANS, ROUTINES, SECURITY, TIMELINE,
  TOOLS, getDept, type Department, type Routine, type ToolId,
} from "./data";

/* ----------------------------------------------------------------- Input */

export type View = "lead" | "it" | "finance";

export type PlanInput = {
  team: string;
  dept: Department;
  size: number;
  jobs: string[];
  tools: ToolId[];
  ai: (typeof AI_USAGE)[number]["id"];
  sec: (typeof SECURITY)[number]["id"];
  idp: (typeof IDP)[number]["id"];
  when: (typeof TIMELINE)[number]["id"];
};

type Params = Record<string, string | string[] | undefined>;
const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) ?? "";
const list = (v: string | string[] | undefined) => one(v).split(",").map((s) => s.trim()).filter(Boolean);
const pick = <T extends { id: string }>(opts: readonly T[], v: string, fallback: T["id"]): T["id"] =>
  opts.some((o) => o.id === v) ? (v as T["id"]) : fallback;

/** Lenient parse: any bad value falls back to a sensible default. */
export function parsePlan(sp: Params): PlanInput | null {
  const dept = getDept(one(sp.d));
  if (!dept) return null;
  const size = Math.min(500, Math.max(2, parseInt(one(sp.n), 10) || 10));
  const jobs = list(sp.jobs).filter((j) => dept.jobs.some((x) => x.id === j)).slice(0, 3);
  const tools = list(sp.tools).filter((t): t is ToolId => t in TOOLS);
  return {
    team: one(sp.team).replace(/[<>]/g, "").slice(0, 40).trim() || `Your ${dept.team}`,
    dept,
    size,
    jobs,
    tools: tools.length ? tools : dept.defaultTools,
    ai: pick(AI_USAGE, one(sp.ai), "some"),
    sec: pick(SECURITY, one(sp.sec), "unsure"),
    idp: pick(IDP, one(sp.idp), "google"),
    when: pick(TIMELINE, one(sp.when), "quarter"),
  };
}

export function planQuery(p: Partial<Omit<PlanInput, "dept">> & { dept?: string; view?: View }) {
  const q = new URLSearchParams();
  if (p.team) q.set("team", p.team);
  if (p.dept) q.set("d", p.dept);
  if (p.size) q.set("n", String(p.size));
  if (p.jobs?.length) q.set("jobs", p.jobs.join(","));
  if (p.tools?.length) q.set("tools", p.tools.join(","));
  if (p.ai) q.set("ai", p.ai);
  if (p.sec) q.set("sec", p.sec);
  if (p.idp) q.set("idp", p.idp);
  if (p.when) q.set("when", p.when);
  if (p.view && p.view !== "lead") q.set("for", p.view);
  return q.toString();
}

export const toQuery = (p: PlanInput, view?: View) =>
  planQuery({ ...p, dept: p.dept.id, view });

/* -------------------------------------------------------- Recommendation */

export type ScoredRoutine = Routine & { score: number; matchedTools: ToolId[] };

export function recommend(p: PlanInput): ScoredRoutine[] {
  const deptRoutines = new Set(p.dept.jobs.flatMap((j) => j.routines));
  const jobRoutines = new Set(p.dept.jobs.filter((j) => p.jobs.includes(j.id)).flatMap((j) => j.routines));
  return [...deptRoutines]
    .filter((slug) => !FOUNDATION.includes(slug))
    .map((slug) => {
      const r = ROUTINES[slug];
      const matchedTools = r.tools.filter((t) => p.tools.includes(t));
      const score = 3 + (jobRoutines.has(slug) ? 4 : 0) + Math.min(3, matchedTools.length) - (matchedTools.length === 0 ? 2 : 0);
      return { ...r, score, matchedTools };
    })
    .sort((a, b) => b.score - a.score || a.slug.localeCompare(b.slug))
    .slice(0, 4);
}

/* --------------------------------------------------------------- Numbers */

export type Estimate = {
  hoursPerPerson: [number, number];
  teamHours: number;
  fte: number;
  creditsPerSeat: number;
  pool: number;
  plan: "business" | "businessPlus" | "enterprise";
  perSeat: number | null;
  monthlyTotal: number | null;
  overage: number;
};

export function estimate(p: PlanInput, routines: Routine[]): Estimate {
  const all = [...routines, ...FOUNDATION.map((s) => ROUTINES[s])];
  const minutes = all.reduce((m, r) => m + ASSUMPTIONS.minutesPerRun[r.cadence] * ASSUMPTIONS.runsPerMonth[r.cadence], 0);
  const credits = all.reduce((c, r) => c + ASSUMPTIONS.creditsPerRun[r.cadence] * ASSUMPTIONS.runsPerMonth[r.cadence], 0);
  const hi = Math.round(minutes / 60);
  const lo = Math.round(hi * 0.6);
  const mid = (hi + lo) / 2;
  const creditsPerSeat = Math.round((ASSUMPTIONS.baseCreditsPerSeat[p.ai] + credits) / 100) * 100;

  const enterprise = p.size > 100 || (p.sec === "yes" && p.size > 50);
  let plan: Estimate["plan"] = "business";
  let overage = 0;
  if (enterprise) plan = "enterprise";
  else if (creditsPerSeat > PLANS.business.creditsPerSeat) {
    const over = (creditsPerSeat - PLANS.business.creditsPerSeat) * PLANS.business.overage;
    if (PLANS.business.annual + over > PLANS.businessPlus.annual) plan = "businessPlus";
    else overage = Math.round(over * p.size);
  }
  const perSeat = plan === "enterprise" ? null : PLANS[plan].annual;
  return {
    hoursPerPerson: [lo, hi],
    teamHours: Math.round(mid * p.size),
    fte: Math.round(((mid * p.size) / ASSUMPTIONS.fteHoursPerMonth) * 10) / 10,
    creditsPerSeat,
    pool: plan === "enterprise" ? creditsPerSeat * p.size : PLANS[plan].creditsPerSeat * p.size,
    plan,
    perSeat,
    monthlyTotal: perSeat === null ? null : perSeat * p.size + overage,
    overage,
  };
}

export const planName = (plan: Estimate["plan"]) =>
  plan === "enterprise" ? "Enterprise" : PLANS[plan].name;

export const fmt = (n: number) => n.toLocaleString("en-US");
export const usd = (n: number) => `$${n.toLocaleString("en-US")}`;

export { DEPARTMENTS };
