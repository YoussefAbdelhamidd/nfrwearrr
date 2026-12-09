import type { Metadata } from "next";
import { Suspense } from "react";
import { connection } from "next/server";
import { ShopClient } from "@/components/shop/ShopClient";
import { getCollections, getProducts } from "@/lib/catalog-data";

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
  return (
    <ShopClient
      products={products}
      collections={collections}
      initialCategory={category ?? null}
      initialQuery={q ?? null}
      mode="shop"
      title="Shop all"
    />
  );
}
