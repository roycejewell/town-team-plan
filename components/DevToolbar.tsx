"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { EXPERIMENTS, overrideCookie, type ExperimentName } from "@/lib/experiments";
import { clearEvents, onEvent, readEvents, setTrackContext, type TrackedEvent } from "@/lib/track";
import { MemoContent } from "./MemoContent";
import { Arrow, btn } from "./ui";

type Tab = "events" | "experiments" | "memo";
const TABS: { id: Tab; label: string }[] = [
  { id: "events", label: "Events" },
  { id: "experiments", label: "Experiments" },
  { id: "memo", label: "Memo" },
];

const OPEN = "tt:toolbar";
/** Open the toolbar on a tab from anywhere (e.g. the header's "Growth memo"). */
export const openToolbar = (tab: Tab) => window.dispatchEvent(new CustomEvent<Tab>(OPEN, { detail: tab }));

export function MemoButton() {
  return (
    <button onClick={() => openToolbar("memo")} className={btn({ variant: "ghost", size: "sm" })}>
      Growth memo
    </button>
  );
}

const summarize = (props: Record<string, unknown>) =>
  Object.entries(props)
    .filter(([k]) => !k.startsWith("exp_") && k !== "path")
    .slice(0, 3)
    .map(([k, v]) => `${k}: ${Array.isArray(v) ? v.join(", ") : String(v)}`)
    .join(" · ");

const time = (ts: number) => new Date(ts).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", second: "2-digit" });

// Town's floating surfaces: off-white, 10px corners, hairline ring, soft lift.
const surface = "rounded-card bg-surface shadow-[inset_0_0_0_1px_var(--sem-border),0_12px_32px_-12px_rgb(28_27_27/0.25)]";
const tabBtn = (on: boolean) =>
  `inline-flex h-[34px] items-center gap-1.5 rounded-control px-2.5 text-sm font-[450] transition-colors ${on ? "bg-ink text-white/95" : "text-ink hover:bg-ink/5"}`;

export function DevToolbar({ assignments }: { assignments: Record<ExperimentName, string> }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [tab, setTab] = useState<Tab>("events");
  const [events, setEvents] = useState<TrackedEvent[]>([]);
  const [latest, setLatest] = useState<TrackedEvent | null>(null);
  const [expanded, setExpanded] = useState<string | null>(null);

  useEffect(() => {
    setTrackContext(Object.fromEntries(Object.entries(assignments).map(([k, v]) => [`exp_${k}`, v])));
  }, [assignments]);

  // Events flow in live; the newest one is flagged briefly in the list and on the closed pill.
  useEffect(() => {
    setEvents(readEvents());
    let t: ReturnType<typeof setTimeout>;
    const off = onEvent((e) => {
      setEvents((l) => (l.some((x) => x.id === e.id) ? l : [e, ...l].slice(0, 100)));
      setLatest(e);
      clearTimeout(t);
      t = setTimeout(() => setLatest(null), 2600);
    });
    return () => { off(); clearTimeout(t); };
  }, []);

  useEffect(() => {
    const onOpen = (ev: Event) => { setTab((ev as CustomEvent<Tab>).detail); setOpen(true); };
    const onKey = (ev: KeyboardEvent) => ev.key === "Escape" && setOpen(false);
    window.addEventListener(OPEN, onOpen);
    window.addEventListener("keydown", onKey);
    return () => { window.removeEventListener(OPEN, onOpen); window.removeEventListener("keydown", onKey); };
  }, []);

  const setVariant = (name: string, v: string) => {
    document.cookie = `${overrideCookie(name)}=${v}; path=/; max-age=7776000; samesite=lax`;
    router.refresh();
  };
  const resetBucket = () => {
    for (const n of Object.keys(EXPERIMENTS)) document.cookie = `${overrideCookie(n)}=; path=/; max-age=0`;
    document.cookie = `tt_uid=${crypto.randomUUID()}; path=/; max-age=7776000; samesite=lax`;
    router.refresh();
  };

  if (!open) {
    return (
      <div className="fixed bottom-4 left-4 z-50">
        <button onClick={() => setOpen(true)} className={`${surface} flex h-[46px] max-w-[calc(100vw-2rem)] items-center gap-2.5 px-3.5 text-sm font-[450] text-ink hover:bg-paper`}>
          <span key={latest?.id ?? "idle"} className={`size-2 shrink-0 rounded-full bg-lake ${latest ? "animate-ping-once" : ""}`} aria-hidden />
          Growth toolbar
          {latest ? (
            <span key={latest.id} className="animate-rise truncate font-mono text-[12px] text-muted">{latest.name}</span>
          ) : (
            <span className="rounded-control bg-ink/5 px-1.5 font-mono text-[12px] text-muted">{events.length}</span>
          )}
        </button>
      </div>
    );
  }

  return (
    <div className="fixed bottom-4 left-4 z-50">
      <section
        aria-label="Growth toolbar"
        className={`${surface} animate-rise flex max-h-[min(80vh,720px)] flex-col overflow-hidden text-ink transition-[width] duration-200 ${
          tab === "memo" ? "w-[min(560px,calc(100vw-2rem))]" : "w-[min(440px,calc(100vw-2rem))]"
        }`}
      >
        <header className="flex items-center gap-0.5 border-b border-line p-1.5">
          {TABS.map((t) => (
            <button key={t.id} onClick={() => setTab(t.id)} aria-pressed={tab === t.id} className={tabBtn(tab === t.id)}>
              {t.label}
              {t.id === "events" && <span className={`font-mono text-[12px] ${tab === t.id ? "text-white/60" : "text-muted"}`}>{events.length}</span>}
            </button>
          ))}
          <button onClick={() => setOpen(false)} className={`${tabBtn(false)} ml-auto text-muted`} aria-label="Close toolbar">
            Close
          </button>
        </header>

        {tab === "events" && (
          <div className="flex min-h-0 flex-col">
            <p className="px-4 pt-3 pb-1 text-[12px] text-muted">Typed events, live. Not sent anywhere (Statsig adapter stubbed).</p>
            <ol className="min-h-0 flex-1 overflow-y-auto px-1.5 pb-1.5" aria-live="polite">
              {events.length === 0 && <li className="px-2 py-8 text-center text-sm text-muted">Click around. Events land here.</li>}
              {events.map((e) => (
                <li key={e.id} className={e.id === latest?.id ? "animate-rise" : undefined}>
                  <button
                    onClick={() => setExpanded(expanded === e.id ? null : e.id)}
                    className={`w-full rounded-control px-2.5 py-2 text-left transition-colors duration-700 hover:bg-ink/5 ${e.id === latest?.id ? "bg-butter" : ""}`}
                    aria-expanded={expanded === e.id}
                  >
                    <div className="flex items-baseline gap-2 font-mono text-[12px]">
                      <span className="size-1.5 shrink-0 translate-y-[-1px] rounded-full bg-lake" aria-hidden />
                      <span className="font-medium text-ink">{e.name}</span>
                      <span className="ml-auto text-faint">{time(e.ts)}</span>
                    </div>
                    {expanded === e.id ? (
                      <pre className="mt-2 overflow-x-auto rounded-control bg-paper p-2.5 font-mono text-[11px] leading-relaxed text-ink-700">{JSON.stringify(e.props, null, 2)}</pre>
                    ) : (
                      <p className="truncate pl-3.5 font-mono text-[11px] text-muted">{summarize(e.props)}</p>
                    )}
                  </button>
                </li>
              ))}
            </ol>
            <footer className="flex border-t border-line p-1.5">
              <button onClick={() => { clearEvents(); setEvents([]); }} className={btn({ variant: "ghost", size: "sm", className: "text-muted" })}>
                Clear
              </button>
            </footer>
          </div>
        )}

        {tab === "experiments" && (
          <div className="overflow-y-auto p-1.5">
            {(Object.keys(EXPERIMENTS) as ExperimentName[]).map((name) => {
              const exp = EXPERIMENTS[name];
              return (
                <fieldset key={name} className="m-1 rounded-card bg-paper p-3.5">
                  <legend className="sr-only">{name}</legend>
                  <p className="font-mono text-[12px] font-medium">{name}</p>
                  <p className="mt-1 text-[13px] leading-snug text-ink-700">{exp.hypothesis}</p>
                  <p className="mt-1 text-[12px] text-muted">Metric: {exp.metric}</p>
                  <div className="mt-2.5 flex flex-wrap gap-1.5">
                    {Object.keys(exp.variants).map((v) => (
                      <label
                        key={v}
                        className={`inline-flex h-[30px] cursor-pointer items-center rounded-control border px-2.5 font-mono text-[12px] transition-colors has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-bluebell ${
                          assignments[name] === v ? "border-ink bg-ink text-white/95" : "border-line-strong hover:bg-ink/5"
                        }`}
                      >
                        <input type="radio" className="sr-only" name={name} checked={assignments[name] === v} onChange={() => setVariant(name, v)} />
                        {v}
                      </label>
                    ))}
                  </div>
                </fieldset>
              );
            })}
            <div className="flex items-center justify-between gap-3 px-2.5 py-2 text-[12px] text-muted">
              <span>Bucketed by cookie. Server-rendered, no flicker.</span>
              <button onClick={resetBucket} className={btn({ variant: "secondary", size: "sm" })}>Re-bucket me</button>
            </div>
          </div>
        )}

        {tab === "memo" && (
          <div className="flex min-h-0 flex-col">
            <div className="min-h-0 flex-1 overflow-y-auto px-5 pt-5 pb-6">
              <MemoContent compact />
            </div>
            <footer className="flex border-t border-line p-1.5">
              <Link href="/memo" onClick={() => setOpen(false)} className={btn({ variant: "ghost", size: "sm" })}>
                Open as a page <Arrow />
              </Link>
            </footer>
          </div>
        )}
      </section>
    </div>
  );
}
