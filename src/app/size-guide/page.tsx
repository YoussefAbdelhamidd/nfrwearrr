import type { Metadata } from "next";
import { Suspense } from "react";
import { connection } from "next/server";
import { ContentHero } from "@/components/content/ContentHero";
import { SizeGuideClient } from "@/components/content/SizeGuideClient";
import { getSizeCharts } from "@/lib/content-data";
import { ContentSkeleton } from "@/components/ui/Skeletons";

export const metadata: Metadata = {
  title: "Size guide",
  description: "NFR size charts and fit finder — every piece is cut oversized.",
};

export default function SizeGuidePage() {
  return (
    <Suspense fallback={<ContentSkeleton variant="table" />}>
      <SizeGuide />
    </Suspense>
  );
}

async function SizeGuide() {
  await connection();
  const charts = await getSizeCharts();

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
        <SizeGuideClient charts={charts} />
      </div>
    </>
  );
}
