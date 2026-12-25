import type { Metadata } from "next";
import { Suspense } from "react";
import { connection } from "next/server";
import Link from "next/link";
import { BUNDLES, resolveBundlePricing, resolveBundleProducts } from "@/data/bundles";
import { formatPrice } from "@/lib/catalog";
import { ShopClient } from "@/components/shop/ShopClient";
import { getCollectionProducts, getCollections, getProducts } from "@/lib/catalog-data";
import { ShopSkeleton } from "@/components/ui/Skeletons";
import { JsonLd } from "@/components/seo/JsonLd";
import {
  breadcrumbJsonLd,
  buildPageMetadata,
  collectionPageJsonLd,
} from "@/lib/seo";

export const metadata: Metadata = buildPageMetadata({
  title: "Shop Streetwear — Hoodies, Crewnecks & Baggy Sweatpants | تسوق",
  description:
    "Shop NFR Wear Egyptian heavyweight streetwear: oversized double zip-up hoodies, black crewnecks, and baggy balloon-fit sweatpants in EGP with Egypt-wide delivery & cash on delivery. تسوق هوديز اوفر سايز، كرو نك، وبنطلونات سويت بانتس باجي في مصر.",
  path: "/shop",
  keywords: [
    "shop streetwear Egypt",
    "oversized hoodie Egypt",
    "double zip-up hoodie Egypt",
    "baggy balloon sweatpants Egypt",
    "heavyweight crewneck Egypt",
    "تسوق ملابس ستريت وير مصر",
    "هودي اوفر سايز مصر",
    "بنطلون سويت بانتس باجي",
    "كرو نك اوفر سايز",
  ],
});

export default function ShopPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; category?: string }>;
}) {
  return (
    <Suspense
      fallback={
        <ShopSkeleton />
      }
    >
      <ShopData searchParams={searchParams} />
    </Suspense>
  );
}

async function ShopData({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; category?: string }>;
}) {
  await connection();
  const { q, category } = await searchParams;
  const [products, collections] = await Promise.all([getProducts({ q }), getCollections()]);
  // Membership per collection so the sidebar's Collection checkboxes can filter in place.
  const members = await Promise.all(
    collections.map(async (c) => {
      const list = await getCollectionProducts(c.slug).catch(() => []);
      return [c.slug, list.map((p) => p.id)] as const;
    }),
  );
  const collectionMembers = Object.fromEntries(members);
  return (
    <>
      <JsonLd
        data={[
          breadcrumbJsonLd([
            { name: "Home", path: "/" },
            { name: "Shop", path: "/shop" },
          ]),
          collectionPageJsonLd({
            name: "NFR Wear Shop — Egyptian Heavyweight Streetwear",
            description:
              "Heavyweight oversized hoodies, double zip-up hoodies, crewnecks, and baggy balloon sweatpants in Egypt.",
            path: "/shop",
            items: products.map((p) => ({
              name: p.name,
              path: `/product/${p.slug}`,
              image: p.images[0]?.src ?? p.cardImage?.src,
              priceEgp: p.price,
            })),
          }),
        ]}
      />
      <section className="border-b border-line bg-ink-950">
        <div className="mx-auto flex max-w-[var(--content-max)] flex-col gap-4 px-[var(--gutter)] py-5 md:flex-row md:items-center md:justify-between">
          <div>
            <p className="nfr-label text-fg-2">Mix &amp; Match Sets</p>
            <p className="mt-1 text-sm text-fg-1">
              Build a full NFR outfit — pick any top &amp; sweatpants colorway and size freely.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2.5">
            {BUNDLES.map((bundle) => {
              const { tops, bottoms } = resolveBundleProducts(bundle, products);
              const topPrice = tops[0]?.price ?? (bundle.slug === "crewneck-sweatpants" ? 750 : 850);
              const bottomPrice = bottoms[0]?.price ?? 800;
              const pricing = resolveBundlePricing(bundle, topPrice, bottomPrice);
              return (
                <Link
                  key={bundle.slug}
                  href={`/bundles/${bundle.slug}`}
                  className="inline-flex items-center gap-2.5 border border-line-strong bg-ink-1000 px-3.5 py-2 text-xs font-semibold uppercase tracking-[0.12em] text-fg-1 transition-colors hover:border-fg-1 hover:bg-ink-900"
                >
                  <span>{bundle.shortName}</span>
                  <span className="text-fg-2">{formatPrice(pricing.finalPrice, "EGP")}</span>
                </Link>
              );
            })}
            <Link
              href="/bundles"
              className="nfr-label ms-1 text-fg-2 underline underline-offset-4 hover:text-fg-1"
            >
              All bundles →
            </Link>
          </div>
        </div>
      </section>
      <ShopClient
        products={products}
        collections={collections}
        collectionMembers={collectionMembers}
        initialCategory={category ?? null}
        initialQuery={q ?? null}
        mode="shop"
        title="Shop all"
      />
    </>
  );
}
