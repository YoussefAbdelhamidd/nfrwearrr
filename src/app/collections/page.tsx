import type { Metadata } from "next";
import { Suspense } from "react";
import { connection } from "next/server";
import { ShopClient } from "@/components/shop/ShopClient";
import { getCollectionProducts, getCollections, getProducts } from "@/lib/catalog-data";

export const metadata: Metadata = {
  title: "Collections",
  description: "Explore NFR collections.",
};

export default function CollectionsPage({
  searchParams,
}: {
  searchParams: Promise<{ collection?: string }>;
}) {
  return (
    <Suspense fallback={<p className="px-5 py-16 text-sm text-muted">Loading collections…</p>}>
      <CollectionsData searchParams={searchParams} />
    </Suspense>
  );
}

async function CollectionsData({ searchParams }: { searchParams: Promise<{ collection?: string }> }) {
  await connection();
  const { collection } = await searchParams;
  const collections = await getCollections();
  const products = collection ? await getCollectionProducts(collection) : await getProducts();
  return <ShopClient products={products} collections={collections} activeCollection={collection ?? null} />;
}
