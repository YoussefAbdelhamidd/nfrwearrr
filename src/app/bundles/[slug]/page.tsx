import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { connection } from "next/server";
import { BUNDLES, getBundleBySlug, resolveBundleProducts } from "@/data/bundles";
import { getProducts } from "@/lib/catalog-data";
import { BundleDetailClient } from "@/components/bundles/BundleDetailClient";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const bundle = getBundleBySlug(slug);
  if (!bundle) return { title: "Bundle not found" };
  return {
    title: bundle.name,
    description: bundle.description,
  };
}

export default function BundleDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-[var(--content-max)] px-[var(--gutter)] py-14">
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
            <div className="aspect-[3/4] animate-pulse border border-line bg-ink-900 lg:col-span-7" />
            <div className="h-[520px] animate-pulse border border-line bg-ink-900 lg:col-span-5" />
          </div>
        </div>
      }
    >
      <BundleDetailData params={params} />
    </Suspense>
  );
}

async function BundleDetailData({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  await connection();
  const { slug } = await params;
  const bundle = getBundleBySlug(slug);
  if (!bundle) notFound();

  const products = await getProducts();
  const { tops, bottoms } = resolveBundleProducts(bundle, products);
  const otherBundle = BUNDLES.find((b) => b.slug !== bundle.slug) ?? null;

  return (
    <BundleDetailClient
      bundle={bundle}
      tops={tops}
      bottoms={bottoms}
      otherBundle={otherBundle}
    />
  );
}
