"use client";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { EXPERIMENTS, overrideCookie, type ExperimentName } from "@/lib/experiments";
import { clearEvents, onEvent, readEvents, setTrackContext, type TrackedEvent } from "@/lib/track";

type Tab = "events" | "experiments";

const summarize = (props: Record<string, unknown>) =>
  Object.entries(props)
    .filter(([k]) => !k.startsWith("exp_") && k !== "path")
    .slice(0, 3)
    .map(([k, v]) => `${k}: ${Array.isArray(v) ? v.join(", ") : String(v)}`)
    .join(" · ");

export function DevToolbar({ assignments }: { assignments: Record<ExperimentName, string> }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [tab, setTab] = useState<Tab>("events");
  const [events, setEvents] = useState<TrackedEvent[]>([]);
  const [toasts, setToasts] = useState<TrackedEvent[]>([]);
  const [toastsOn, setToastsOn] = useState(true);
  const [expanded, setExpanded] = useState<string | null>(null);

  useEffect(() => {
    setTrackContext(Object.fromEntries(Object.entries(assignments).map(([k, v]) => [`exp_${k}`, v])));
  }, [assignments]);

  useEffect(() => {
    setEvents(readEvents());
    setToastsOn(localStorage.getItem("tt_toasts") !== "off");
    return onEvent((e) => {
      setEvents((l) => [e, ...l].slice(0, 100));
      setToasts((t) => [e, ...t].slice(0, 3));
      setTimeout(() => setToasts((t) => t.filter((x) => x.id !== e.id)), 3600);
    });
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
  const toggleToasts = () => {
    const next = !toastsOn;
    setToastsOn(next);
    localStorage.setItem("tt_toasts", next ? "on" : "off");
  };

  return (
    <>
      {/* Toasts */}
      {toastsOn && (
        <div className="pointer-events-none fixed top-20 right-4 z-50 flex sm:top-auto sm:bottom-4 w-[min(340px,calc(100vw-2rem))] flex-col gap-2" aria-live="off">
          {toasts.map((t) => (
            <div key={t.id} className="animate-pop rounded-2xl border border-white/10 bg-ink/95 px-4 py-3 text-white shadow-xl backdrop-blur">
              <div className="flex items-center gap-2 font-mono text-[12px]">
                <span className="size-1.5 rounded-full bg-[#7fd18b]" aria-hidden />
                <span className="font-medium">{t.name}</span>
                <span className="ml-auto text-white/40">event</span>
              </div>
              <p className="mt-1 truncate font-mono text-[11px] text-white/60">{summarize(t.props)}</p>
            </div>
          ))}
        </div>
      )}

      {/* Toolbar */}
      <div className="fixed bottom-4 left-4 z-50">
        {open ? (
          <section
            aria-label="Growth toolbar"
            className="animate-rise flex max-h-[70vh] w-[min(420px,calc(100vw-2rem))] flex-col overflow-hidden rounded-3xl border border-white/10 bg-ink text-white shadow-2xl"
          >
            <header className="flex items-center gap-1 border-b border-white/10 p-2">
              {(["events", "experiments"] as Tab[]).map((t) => (
                <button
                  key={t}
                  onClick={() => setTab(t)}
                  aria-pressed={tab === t}
                  className={`rounded-full px-3 py-1.5 text-[13px] capitalize ${tab === t ? "bg-white/15" : "text-white/60 hover:text-white"}`}
                >
                  {t}
                  {t === "events" && <span className="ml-1.5 text-white/40">{events.length}</span>}
                </button>
              ))}
              <button onClick={() => setOpen(false)} className="ml-auto rounded-full px-3 py-1.5 text-[13px] text-white/60 hover:text-white" aria-label="Close toolbar">
                Close
              </button>
            </header>

            {tab === "events" ? (
              <div className="flex min-h-0 flex-col">
                <div className="flex items-center gap-3 px-4 py-2 text-[12px] text-white/50">
                  <span>Typed events · not sent anywhere (Statsig adapter stubbed)</span>
                </div>
                <ol className="min-h-0 flex-1 overflow-y-auto px-2 pb-2">
                  {events.length === 0 && <li className="px-2 py-6 text-center text-sm text-white/50">Click around. Events land here.</li>}
                  {events.map((e) => (
                    <li key={e.id}>
                      <button
                        onClick={() => setExpanded(expanded === e.id ? null : e.id)}
                        className="w-full rounded-xl px-2 py-2 text-left hover:bg-white/5"
                        aria-expanded={expanded === e.id}
                      >
                        <div className="flex items-baseline gap-2 font-mono text-[12px]">
                          <span className="font-medium">{e.name}</span>
                          <span className="ml-auto text-white/35">{new Date(e.ts).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", second: "2-digit" })}</span>
                        </div>
                        {expanded === e.id ? (
                          <pre className="mt-2 overflow-x-auto rounded-lg bg-black/40 p-2 text-[11px] leading-relaxed text-white/75">{JSON.stringify(e.props, null, 2)}</pre>
                        ) : (
                          <p className="truncate font-mono text-[11px] text-white/45">{summarize(e.props)}</p>
                        )}
                      </button>
                    </li>
                  ))}
                </ol>
                <footer className="flex gap-2 border-t border-white/10 p-2 text-[12px]">
                  <button onClick={toggleToasts} className="rounded-full px-3 py-1.5 text-white/70 hover:bg-white/10">
                    Toasts: {toastsOn ? "on" : "off"}
                  </button>
                  <button onClick={() => { clearEvents(); setEvents([]); }} className="rounded-full px-3 py-1.5 text-white/70 hover:bg-white/10">
                    Clear
                  </button>
                </footer>
              </div>
            ) : (
              <div className="overflow-y-auto p-2">
                {(Object.keys(EXPERIMENTS) as ExperimentName[]).map((name) => {
                  const exp = EXPERIMENTS[name];
                  return (
                    <fieldset key={name} className="mb-2 rounded-2xl bg-white/5 p-3">
                      <legend className="sr-only">{name}</legend>
                      <p className="font-mono text-[12px] font-medium">{name}</p>
                      <p className="mt-1 text-[12px] leading-snug text-white/55">{exp.hypothesis}</p>
                      <p className="mt-1 text-[11px] text-white/40">Metric: {exp.metric}</p>
                      <div className="mt-2 flex flex-wrap gap-1.5">
                        {Object.keys(exp.variants).map((v) => (
                          <label
                            key={v}
                            className={`cursor-pointer rounded-full border px-3 py-1 font-mono text-[12px] has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-bluebell ${
                              assignments[name] === v ? "border-white bg-white text-ink" : "border-white/20 text-white/70 hover:border-white/50"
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
                <div className="flex items-center justify-between px-2 py-2 text-[12px] text-white/50">
                  <span>Bucketed by cookie · server-rendered, no flicker</span>
                  <button onClick={resetBucket} className="rounded-full px-3 py-1.5 text-white/70 hover:bg-white/10">Re-bucket me</button>
                </div>
              </div>
            )}
          </section>
        ) : (
          <button
            onClick={() => setOpen(true)}
            className="flex items-center gap-2 rounded-full bg-ink px-4 py-2.5 text-[13px] font-medium text-white shadow-xl hover:bg-ink-700"
          >
            <span className="size-2 rounded-full bg-[#7fd18b]" aria-hidden />
            Growth toolbar
            <span className="rounded-full bg-white/15 px-1.5 text-[11px]">{events.length}</span>
          </button>
        )}
      </div>
    </>
  );
}
