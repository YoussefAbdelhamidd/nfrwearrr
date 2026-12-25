import type { Metadata } from "next";
import { Suspense } from "react";
import { connection } from "next/server";
import { notFound } from "next/navigation";
import { ProductClient } from "@/components/product/ProductClient";
import { getProduct, getProducts } from "@/lib/catalog-data";
import { ProductSkeleton } from "@/components/ui/Skeletons";
import { JsonLd } from "@/components/seo/JsonLd";
import {
  breadcrumbJsonLd,
  buildPageMetadata,
  productBilingualTerms,
  productJsonLd,
} from "@/lib/seo";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const product = await getProduct(slug).catch(() => null);
  if (!product) {
    return {
      title: slug.replaceAll("-", " "),
      alternates: { canonical: `https://nfrwear.com/product/${slug}` },
    };
  }

  const priceText = `EGP ${product.price.toLocaleString("en-US")}`;
  const { arLabel, keywords } = productBilingualTerms(product);
  const primaryImage = product.images[0] ?? product.cardImage;
  const baseDesc =
    product.description?.trim() ||
    `Shop ${product.name} by NFR Wear — heavyweight Egyptian streetwear built for oversized comfort.`;

  return buildPageMetadata({
    title: `${product.name} — ${priceText}`,
    description: `${baseDesc} Price: ${priceText}. Egypt-wide shipping & cash on delivery. ${arLabel} من نفر وير.`,
    path: `/product/${product.slug}`,
    keywords,
    image: primaryImage
      ? {
          url: primaryImage.src,
          alt: primaryImage.alt || `${product.name} — NFR Wear Egyptian Streetwear`,
          width: 864,
          height: 1152,
        }
      : undefined,
  });
}

export default function ProductPage({ params }: Props) {
  return (
    <Suspense
      fallback={
        <ProductSkeleton />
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
  return (
    <>
      <JsonLd
        data={[
          breadcrumbJsonLd([
            { name: "Home", path: "/" },
            { name: "Shop", path: "/shop" },
            { name: product.name, path: `/product/${product.slug}` },
          ]),
          productJsonLd(product),
        ]}
      />
      <ProductClient product={product} related={fallbackRelated} />
    </>
  );
}
