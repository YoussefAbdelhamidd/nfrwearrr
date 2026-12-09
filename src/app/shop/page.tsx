import type { Metadata } from "next";
import { Suspense } from "react";
import { connection } from "next/server";
import { ShopClient } from "@/components/shop/ShopClient";
import { getProducts } from "@/lib/catalog-data";

export const metadata: Metadata = {
  title: "Shop",
  description: "Shop NFR — modern streetwear inspired by Kemet.",
};

export default function ShopPage() {
  return (
    <Suspense fallback={<p className="px-5 py-16 text-sm text-muted">Loading the shop…</p>}>
      <ShopData />
    </Suspense>
  );
}

async function ShopData() {
  await connection();
  const products = await getProducts();
  return <ShopClient products={products} />;
}
