import type { Metadata } from "next";
import { buildPageMetadata } from "@/lib/seo";
import { Suspense } from "react";
import { connection } from "next/server";
import { ContentHero } from "@/components/content/ContentHero";
import { SizeGuideClient } from "@/components/content/SizeGuideClient";
import { getSizeCharts } from "@/lib/content-data";
import { ContentSkeleton } from "@/components/ui/Skeletons";

export const metadata: Metadata = buildPageMetadata({
  title: "Size Guide — Oversized Streetwear Fit Chart | دليل المقاسات",
  description:
    "NFR Wear size charts and fit finder for oversized hoodies, double zip-ups, crewnecks, and baggy balloon sweatpants. دليل مقاسات الهوديز الأوفر سايز والبنطلونات الباجي من نفر وير.",
  path: "/size-guide",
  keywords: [
    "NFR Wear size guide",
    "oversized hoodie size chart Egypt",
    "baggy sweatpants sizing",
    "دليل مقاسات اوفر سايز",
  ],
});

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
