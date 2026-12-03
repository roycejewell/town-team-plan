/* eslint-disable @next/next/no-img-element */
import Link from "next/link";
import { btn } from "@/components/ui";

export default function NotFound() {
  return (
    <div className="mx-auto max-w-xl px-5 py-24 text-center">
      <img src="/town/home/illustrations/townies/townie-rain-cloud-cups.webp" alt="" aria-hidden className="mx-auto h-48 w-auto" />
      <h1 className="mt-6 font-slab text-4xl font-medium">This plan link is broken</h1>
      <p className="mt-3 text-lg text-ink-700">No worries. Building a new one takes about 60 seconds.</p>
      <Link href="/build?src=404" className={btn({ size: "lg", className: "mt-8" })}>Build your team&apos;s plan</Link>
    </div>
  );
}
