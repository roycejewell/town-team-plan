import { ConceptBanner, Header } from "@/components/Header";

export default function SiteLayout({ children }: LayoutProps<"/">) {
  return (
    <div className="flex min-h-dvh flex-col">
      <ConceptBanner />
      <Header />
      <main id="main" className="flex flex-1 flex-col">{children}</main>
    </div>
  );
}
