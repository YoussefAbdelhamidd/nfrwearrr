import type { Metadata } from "next";
import { buildPageMetadata } from "@/lib/seo";
import { Suspense } from "react";
import { connection } from "next/server";
import { ContentHero } from "@/components/content/ContentHero";
import { SizeGuideClient } from "@/components/content/SizeGuideClient";
import { getSizeCharts } from "@/lib/content-data";
import { getProducts } from "@/lib/catalog-data";
import { categoriesWithProducts } from "@/lib/shop-categories";
import { ContentSkeleton } from "@/components/ui/Skeletons";

export const metadata: Metadata = buildPageMetadata({
  title: "Size Guide — Heavyweight Streetwear Fit Chart | دليل المقاسات",
  description:
    "NFR Wear size charts and fit finder for heavyweight hoodies, double zip-ups, crewnecks, and baggy balloon sweatpants. دليل مقاسات الهوديز التقيلة والبنطلونات الباجي من نفر وير.",
  path: "/size-guide",
  keywords: [
    "NFR Wear size guide",
    "hoodie size chart Egypt",
    "baggy sweatpants sizing",
    "دليل مقاسات الهودي",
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
  const [allCharts, products] = await Promise.all([getSizeCharts(), getProducts().catch(() => [])]);
  // Hide size charts for categories with no products (e.g. Tees). If the catalog
  // can't be loaded, fall back to showing every chart.
  const stocked = new Set(categoriesWithProducts(products).map((c) => c.slug));
  // The crewneck lives in the Hoodies category, so its chart follows the hoodies.
  const hasCrewneck = products.some((p) => /crew\s*-?\s*neck/i.test(`${p.slug} ${p.name}`));
  const entries = Object.entries(allCharts).filter(([key]) => {
    if (stocked.size === 0) return true;
    const k = key.toLowerCase();
    if (k === "crewnecks") return hasCrewneck || stocked.has("crewnecks") || stocked.has("hoodies");
    return stocked.has(k);
  });
  const charts = (entries.length > 0 ? Object.fromEntries(entries) : allCharts) as typeof allCharts;

  return (
    <>
      <ContentHero
        title="Size guide"
        subtitle="Every NFR piece is cut relaxed. Size down for a closer fit — or let the fit finder decide."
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
