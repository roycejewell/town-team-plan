"use client";
/**
 * Typed tracking. Events are not sent anywhere in this demo: the inspector
 * adapter shows them as toasts and in the dev toolbar. Swapping in Statsig is
 * a one-adapter change (see statsigAdapter).
 */
export type View = "lead" | "it" | "finance";

export type EventMap = {
  page_viewed: { path: string; view?: View };
  experiment_exposure: { experiment: string; variant: string };
  cta_clicked: { id: string; surface: string; variant?: string };
  builder_started: { src: string; department?: string };
  builder_step_completed: { step: 1 | 2 | 3; ms_on_step: number };
  plan_generated: { department: string; team_size: number; plan: string; routines: string[] };
  plan_shared: { method: "copy_link" | "email"; for: View };
  plan_viewed_forwarded: { for: View };
  plan_view_switched: { from: View; to: View };
  it_email_sent: { variant: string; method: "mailto" | "copy" };
  sales_form_submitted: { prefilled: boolean; size_bucket: string; timeline?: string };
};

export type EventName = keyof EventMap;
export type TrackedEvent = { id: string; name: EventName; props: Record<string, unknown>; ts: number };

type Adapter = (e: TrackedEvent) => void;

const STORE = "tt_events";
const BUS = "tt:event";

const inspectorAdapter: Adapter = (e) => {
  try {
    const list: TrackedEvent[] = JSON.parse(sessionStorage.getItem(STORE) ?? "[]");
    list.unshift(e);
    sessionStorage.setItem(STORE, JSON.stringify(list.slice(0, 100)));
  } catch {}
  window.dispatchEvent(new CustomEvent(BUS, { detail: e }));
};

const consoleAdapter: Adapter = (e) => {
  if (process.env.NODE_ENV !== "production") console.debug("[track]", e.name, e.props);
};

// Production: one line away.
// import Statsig from "@statsig/js-client";
// const statsigAdapter: Adapter = (e) => Statsig.instance().logEvent(e.name, undefined, e.props);

const adapters: Adapter[] = [inspectorAdapter, consoleAdapter];

/** Context attached to every event (experiment assignments, plan code…). */
const context: Record<string, unknown> = {};
export const setTrackContext = (c: Record<string, unknown>) => Object.assign(context, c);

export function track<K extends EventName>(name: K, props: EventMap[K]) {
  if (typeof window === "undefined") return;
  const e: TrackedEvent = {
    id: Math.random().toString(36).slice(2),
    name,
    props: { ...props, ...context },
    ts: Date.now(),
  };
  adapters.forEach((a) => a(e));
}

export const readEvents = (): TrackedEvent[] => {
  try { return JSON.parse(sessionStorage.getItem(STORE) ?? "[]"); } catch { return []; }
};
export const clearEvents = () => sessionStorage.removeItem(STORE);
export const onEvent = (fn: (e: TrackedEvent) => void) => {
  const h = (ev: Event) => fn((ev as CustomEvent<TrackedEvent>).detail);
  window.addEventListener(BUS, h);
  return () => window.removeEventListener(BUS, h);
};
