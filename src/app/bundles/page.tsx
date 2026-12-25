import type { Metadata } from "next";
import { Suspense } from "react";
import { connection } from "next/server";
import { BUNDLES } from "@/data/bundles";
import { getProducts } from "@/lib/catalog-data";
import { BundleCard } from "@/components/bundles/BundleCard";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { Button } from "@/components/ui/Button";
import { JsonLd } from "@/components/seo/JsonLd";
import {
  breadcrumbJsonLd,
  buildPageMetadata,
  collectionPageJsonLd,
} from "@/lib/seo";

export const metadata: Metadata = buildPageMetadata({
  title: "Mix & Match Streetwear Bundles | باندلز ستريت وير",
  description:
    "Build your NFR Wear uniform in Egypt. Mix and match any Crewneck or Double Zip-Up Hoodie with any baggy balloon sweatpants colorway and size — cash on delivery available. باندلز ستريت وير كرو نك أو هودي بسوستة مع بنطلون سويت بانتس باجي.",
  path: "/bundles",
  keywords: [
    "streetwear bundles Egypt",
    "hoodie and sweatpants set Egypt",
    "crewneck and sweatpants bundle Egypt",
    "mix and match streetwear Egypt",
    "باندلز ستريت وير",
    "طقم هودي وسويت بانتس مصر",
    "طقم كرو نك وبنطلون باجي",
  ],
  image: {
    url: BUNDLES[0]?.images[0]?.src ?? "/images/og-nfr-wear.jpg",
    alt: "NFR Wear Mix & Match Streetwear Bundles — Egyptian Streetwear Sets",
  },
});

export default function BundlesPage() {
  return (
    <div className="mx-auto max-w-[var(--content-max)] px-[var(--gutter)] pb-20 pt-10 md:pb-28 md:pt-16">
      <JsonLd
        data={[
          breadcrumbJsonLd([
            { name: "Home", path: "/" },
            { name: "Bundles", path: "/bundles" },
          ]),
          collectionPageJsonLd({
            name: "NFR Wear Mix & Match Streetwear Bundles",
            description:
              "Mix and match NFR Wear tops (Crewneck or Double Zip-Up Hoodie) with any baggy balloon sweatpants colorway and size.",
            path: "/bundles",
            items: BUNDLES.map((b) => ({
              name: `NFR ${b.name}`,
              path: `/bundles/${b.slug}`,
              image: b.images[0]?.src,
            })),
          }),
        ]}
      />
      <div className="max-w-2xl">
        <p className="nfr-label text-fg-2">NFR Sets</p>
        <h1 className="font-display mt-3 text-[clamp(38px,9vw,64px)] leading-[0.94] text-fg-1">
          Mix &amp; Match Bundles
        </h1>
        <p className="mt-4 text-sm leading-relaxed text-fg-2 md:text-base">
          Pair any top with any sweatpants colorway and pick your exact size for each piece.
          Zero limits — build the exact black-and-white shadow fit you want.
        </p>
      </div>

      {/* 3-step explainer strip */}
      <div className="mt-8 grid grid-cols-1 gap-3 border border-line bg-ink-950 p-4 md:mt-10 md:grid-cols-3 md:gap-6 md:p-6">
        <div className="flex items-start gap-3">
          <span className="flex h-7 w-7 shrink-0 items-center justify-center border border-fg-1 text-xs font-bold text-fg-1">
            1
          </span>
          <div>
            <p className="nfr-label text-fg-1">Choose your bundle</p>
            <p className="mt-1 text-xs leading-relaxed text-fg-3">
              Crewneck + Sweatpants or Double Zip-Up Hoodie + Sweatpants.
            </p>
          </div>
        </div>
        <div className="flex items-start gap-3">
          <span className="flex h-7 w-7 shrink-0 items-center justify-center border border-fg-1 text-xs font-bold text-fg-1">
            2
          </span>
          <div>
            <p className="nfr-label text-fg-1">Mix colors &amp; sizes freely</p>
            <p className="mt-1 text-xs leading-relaxed text-fg-3">
              Pick any top color + size and any sweatpants color + size independently.
            </p>
          </div>
        </div>
        <div className="flex items-start gap-3">
          <span className="flex h-7 w-7 shrink-0 items-center justify-center border border-fg-1 text-xs font-bold text-fg-1">
            3
          </span>
          <div>
            <p className="nfr-label text-fg-1">One-click add to bag</p>
            <p className="mt-1 text-xs leading-relaxed text-fg-3">
              Both pieces land in your bag together with live stock and Egypt-wide shipping.
            </p>
          </div>
        </div>
      </div>

      <section className="mt-12 md:mt-14">
        <SectionHeader title="Available Sets" />
        <Suspense
          fallback={
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2 md:gap-8">
              <div className="aspect-[3/4] animate-pulse border border-line bg-ink-900" />
              <div className="aspect-[3/4] animate-pulse border border-line bg-ink-900" />
            </div>
          }
        >
          <BundlesGrid />
        </Suspense>
      </section>

      <div className="mt-14 flex flex-col items-start justify-between gap-4 border-t border-line pt-8 md:flex-row md:items-center">
        <div>
          <p className="nfr-label text-fg-2">Looking for single pieces?</p>
          <p className="mt-1 text-sm text-fg-3">
            Shop every crewneck, zip-up hoodie, and sweatpants colorway individually.
          </p>
        </div>
        <Button href="/shop" variant="secondary">
          Shop all pieces →
        </Button>
      </div>
    </div>
  );
}

async function BundlesGrid() {
  await connection();
  const products = await getProducts();
  return (
    <div className="grid grid-cols-1 gap-6 md:grid-cols-2 md:gap-8">
      {BUNDLES.map((bundle, i) => (
        <BundleCard
          key={bundle.slug}
          bundle={bundle}
          products={products}
          priority={i === 0}
        />
      ))}
    </div>
  );
}
