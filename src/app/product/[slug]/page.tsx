import type { Metadata } from "next";
import { Suspense } from "react";
import { connection } from "next/server";
import { notFound } from "next/navigation";
import { ProductClient } from "@/components/product/ProductClient";
import { getProduct, getProducts } from "@/lib/catalog-data";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  return { title: slug.replaceAll("-", " ") };
}

export default function ProductPage({ params }: Props) {
  return (
    <Suspense fallback={<p className="px-5 py-16 text-sm text-muted">Loading product…</p>}>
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
  const related = catalog.filter((item) => item.slug !== slug).slice(0, 4);
  return <ProductClient product={product} related={related} />;
}
