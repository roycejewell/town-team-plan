import type { Metadata } from "next";
import { Suspense } from "react";
import { Builder } from "@/components/Builder";

export const metadata: Metadata = { title: "Build your team's plan" };

export default function BuildPage() {
  return (
    <Suspense fallback={<div className="min-h-[80vh]" />}>
      <Builder />
    </Suspense>
  );
}
