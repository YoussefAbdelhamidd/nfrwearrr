import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { connection } from "next/server";
import {
  BUNDLES,
  getBundleBySlug,
  resolveBundlePricing,
  resolveBundleProducts,
} from "@/data/bundles";
import { getProducts } from "@/lib/catalog-data";
import { BundleDetailClient } from "@/components/bundles/BundleDetailClient";
import { IrlAlbum } from "@/components/product/IrlAlbum";
import { irlPhotosForBundle } from "@/data/irl-photos";
import { JsonLd } from "@/components/seo/JsonLd";
import {
  breadcrumbJsonLd,
  buildPageMetadata,
  bundleJsonLd,
} from "@/lib/seo";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const bundle = getBundleBySlug(slug);
  if (!bundle) return { title: "Bundle not found" };

  const products = await getProducts().catch(() => []);
  const { tops, bottoms } = resolveBundleProducts(bundle, products);
  const topPrice = tops[0]?.price ?? (bundle.slug === "crewneck-sweatpants" ? 750 : 850);
  const bottomPrice = bottoms[0]?.price ?? 800;
  const pricing = resolveBundlePricing(bundle, topPrice, bottomPrice);
  const priceText = `EGP ${pricing.finalPrice.toLocaleString("en-US")}`;
  const arBundleName =
    bundle.slug === "crewneck-sweatpants"
      ? "باندل كرو نك تقيل + بنطلون سويت بانتس باجي"
      : "باندل هودي بسوستة مزدوجة + بنطلون سويت بانتس باجي";

  return buildPageMetadata({
    title: `${bundle.name} (${priceText})`,
    description: `${bundle.description} Live price: ${priceText} with Egypt-wide delivery & cash on delivery. ${arBundleName} من نفر وير.`,
    path: `/bundles/${bundle.slug}`,
    keywords: [
      bundle.name,
      `NFR ${bundle.name}`,
      "streetwear bundle Egypt",
      "baggy balloon sweatpants Egypt",
      arBundleName,
      "باندلز ستريت وير",
      "ملابس ستريت وير مصر",
      "دفع عند الاستلام مصر",
    ],
    image: bundle.images[0]
      ? {
          url: bundle.images[0].src,
          alt: bundle.images[0].alt,
          width: 1200,
          height: 1500,
        }
      : undefined,
  });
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

  const topPrice = tops[0]?.price ?? (bundle.slug === "crewneck-sweatpants" ? 750 : 850);
  const bottomPrice = bottoms[0]?.price ?? 800;
  const pricing = resolveBundlePricing(bundle, topPrice, bottomPrice);
  const inStock =
    tops.some((p) => p.variants.some((v) => v.inStock)) &&
    bottoms.some((p) => p.variants.some((v) => v.inStock));

  return (
    <>
      <JsonLd
        data={[
          breadcrumbJsonLd([
            { name: "Home", path: "/" },
            { name: "Bundles", path: "/bundles" },
            { name: bundle.name, path: `/bundles/${bundle.slug}` },
          ]),
          bundleJsonLd(bundle, pricing.finalPrice, inStock),
        ]}
      />
      <BundleDetailClient
        bundle={bundle}
        tops={tops}
        bottoms={bottoms}
        otherBundle={otherBundle}
      />
      <IrlAlbum
        productSlug={`bundle-${bundle.slug}`}
        productName={bundle.name}
        photos={irlPhotosForBundle(bundle.top.productSlugs, bundle.bottom.productSlugs)}
      />
    </>
  );
}
