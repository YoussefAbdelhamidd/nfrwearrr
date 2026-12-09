import type { Metadata } from "next";
import { Suspense } from "react";
import { connection } from "next/server";
import { notFound } from "next/navigation";
import { ProductClient } from "@/components/product/ProductClient";
import { getProduct, getProducts } from "@/lib/catalog-data";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const product = await getProduct(slug).catch(() => null);
  return {
    title: product?.name ?? slug.replaceAll("-", " "),
    description: product?.description,
  };
}

export default function ProductPage({ params }: Props) {
  return (
    <Suspense
      fallback={
        <p className="px-[var(--gutter)] py-16 text-sm text-fg-3">Loading product…</p>
      }
    >
      <ProductDetail params={params} />
    </Suspense>
  );
}

async function ProductDetail({ params }: Props) {
  await connection();
  const { slug } = await params;
  const product = await getProduct(slug);
  if (!product) notFound();
  const catalog = await getProducts();
  const related = catalog
    .filter(
      (item) =>
        item.slug !== slug &&
        (item.category === product.category || item.featured),
    )
    .slice(0, 4);
  const fallbackRelated =
    related.length > 0
      ? related
      : catalog.filter((item) => item.slug !== slug).slice(0, 4);
  return <ProductClient product={product} related={fallbackRelated} />;
}
