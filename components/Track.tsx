"use client";
import Link from "next/link";
import { useEffect, useRef, type ComponentProps } from "react";
import { setTrackContext, track, type EventMap, type EventName } from "@/lib/track";

/** Fire once on mount. */
export function TrackOnMount<K extends EventName>({ name, props }: { name: K; props: EventMap[K] }) {
  const fired = useRef(false);
  useEffect(() => {
    if (fired.current) return;
    fired.current = true;
    track(name, props);
  }, [name, props]);
  return null;
}

export function Exposure({ name, variant }: { name: string; variant: string }) {
  return <TrackOnMount name="experiment_exposure" props={{ experiment: name, variant }} />;
}

export function TrackContext({ value }: { value: Record<string, unknown> }) {
  useEffect(() => { setTrackContext(value); }, [value]);
  return null;
}

type TrackLinkProps = ComponentProps<typeof Link> & { event: EventMap["cta_clicked"] };
export function TrackLink({ event, onClick, ...rest }: TrackLinkProps) {
  return <Link {...rest} onClick={(e) => { track("cta_clicked", event); onClick?.(e); }} />;
}
