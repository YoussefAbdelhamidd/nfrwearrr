import type { Metadata } from "next";
import { ContentHero } from "@/components/content/ContentHero";
import { SizeGuideClient } from "@/components/content/SizeGuideClient";

export const metadata: Metadata = {
  title: "Size guide",
  description: "NFR size charts and fit finder — every piece is cut oversized.",
};

export default function SizeGuidePage() {
  return (
    <>
      <ContentHero
        title="Size guide"
        subtitle="Every NFR piece is cut oversized. Size down for a regular fit — or let the fit finder decide."
        crumbs={[
          { label: "Home", href: "/" },
          { label: "Help", href: "/faq" },
          { label: "Size guide" },
        ]}
      />
      <div className="mt-10">
        <SizeGuideClient />
      </div>
    </>
  );
}
