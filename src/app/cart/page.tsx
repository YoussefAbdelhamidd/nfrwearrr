import type { Metadata } from "next";
import { Suspense } from "react";
import { connection } from "next/server";
import { CartPageClient } from "@/components/cart/CartPageClient";
import { getProducts } from "@/lib/catalog-data";

export const metadata: Metadata = {
  title: "Your bag",
  description: "Review your NFR bag and checkout.",
};

export default function CartPage() {
  return (
    <Suspense
      fallback={
        <p className="px-[var(--gutter)] py-16 text-sm text-fg-3">Loading bag…</p>
      }
    >
      <CartData />
    </Suspense>
  );
}

async function CartData() {
  await connection();
  const products = await getProducts().catch(() => []);
  const featured = products.filter((p) => p.featured).slice(0, 4);
  const list = featured.length > 0 ? featured : products.slice(0, 4);
  return <CartPageClient featured={list} />;
}
