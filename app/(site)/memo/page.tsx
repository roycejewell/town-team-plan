import type { Metadata } from "next";
import Link from "next/link";
import { MemoContent } from "@/components/MemoContent";
import { TrackOnMount } from "@/components/Track";
import { btn } from "@/components/ui";

export const metadata: Metadata = { title: "Growth memo" };

export default function Memo() {
  return (
    <article className="mx-auto max-w-2xl px-5 py-16">
      <TrackOnMount name="page_viewed" props={{ path: "/memo" }} />
      <MemoContent />
      <div className="mt-12 flex flex-wrap gap-3">
        <Link href="/build?src=memo" className={btn({ size: "lg" })}>Try the builder</Link>
        <Link href="/" className={btn({ size: "lg", variant: "secondary" })}>Back to the page</Link>
      </div>
    </article>
  );
}
