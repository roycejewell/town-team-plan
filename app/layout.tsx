import type { Metadata } from "next";
import { Suspense } from "react";
import { Caveat, Geist, Geist_Mono, Roboto_Slab } from "next/font/google";
import { DevToolbar } from "@/components/DevToolbar";
import { ConceptBanner, Footer, Header } from "@/components/Header";
import { getAllAssignments } from "@/lib/experiments.server";
import "./globals.css";

// Town's brand faces are licensed (ABC Diatype, a slab, a custom hand) —
// these are close open-source stand-ins.
const sans = Geist({ variable: "--font-geist-sans", subsets: ["latin"] });
const mono = Geist_Mono({ variable: "--font-geist-mono", subsets: ["latin"] });
const slab = Roboto_Slab({ variable: "--font-slab", subsets: ["latin"] });
const hand = Caveat({ variable: "--font-hand", subsets: ["latin"] });

export const metadata: Metadata = {
  metadataBase: new URL(process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : "http://localhost:3000"),
  title: { default: "Town for Business — Build your team's plan", template: "%s · Town for Business (concept)" },
  description: "Build a plan for your team to work with Town, and share it with your lead, IT and finance.",
  robots: { index: false, follow: false },
};

async function Toolbar() {
  return <DevToolbar assignments={await getAllAssignments()} />;
}

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${sans.variable} ${mono.variable} ${slab.variable} ${hand.variable}`}>
      <body className="min-h-dvh">
        <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:rounded-full focus:bg-ink focus:px-4 focus:py-2 focus:text-white">
          Skip to content
        </a>
        <ConceptBanner />
        <Header />
        <main id="main">{children}</main>
        <Footer />
        <Suspense>
          <Toolbar />
        </Suspense>
      </body>
    </html>
  );
}
