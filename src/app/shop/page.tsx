import type { Metadata } from "next";
import { Suspense } from "react";
import { connection } from "next/server";
import { ShopClient } from "@/components/shop/ShopClient";
import { getCollectionProducts, getCollections, getProducts } from "@/lib/catalog-data";

export const metadata: Metadata = {
  title: "Shop",
  description: "Shop NFR — shadow-driven streetwear. Hoodies, sweatpants, and more.",
};

export default function ShopPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; category?: string }>;
}) {
  return (
    <Suspense
      fallback={
        <p className="px-[var(--gutter)] py-16 text-sm text-fg-3">Loading the shop…</p>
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
    <ShopClient
      products={products}
      collections={collections}
      collectionMembers={collectionMembers}
      initialCategory={category ?? null}
      initialQuery={q ?? null}
      mode="shop"
      title="Shop all"
    />
  );
}
