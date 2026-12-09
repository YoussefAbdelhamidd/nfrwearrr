import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Suspense } from "react";
import { connection } from "next/server";
import { notFound } from "next/navigation";
import { presentCollection, fallbackCollections } from "@/data/collections";
import { assets } from "@/data/assets";
import { ShopClient } from "@/components/shop/ShopClient";
import { Button } from "@/components/ui/Button";
import { getCollectionProducts, getCollections } from "@/lib/catalog-data";

type Props = {
  params: Promise<{ slug: string }>;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const collections = await getCollections().catch(() => []);
  const match =
    collections.find((c) => c.slug === slug) ||
    fallbackCollections.find((c) => c.slug === slug);
  return {
    title: match?.name ?? "Collection",
    description: match?.description || presentCollection(slug).blurb,
  };
}

export default function CollectionPage({ params }: Props) {
  return (
    <Suspense
      fallback={
        <p className="px-[var(--gutter)] py-16 text-sm text-fg-3">Loading collection…</p>
      }
    >
      <CollectionData params={params} />
    </Suspense>
  );
}

function CollectionInterlude() {
  return (
    <section className="relative col-span-full min-h-[200px] overflow-hidden border border-line md:min-h-[240px]">
      <Image
        src={assets.shop.collectionHero.src}
        alt=""
        fill
        quality={85}
        className="object-cover object-[20%_18%]"
        sizes="100vw"
      />
      <div className="absolute inset-0 bg-gradient-to-r from-ink-1000/55 via-ink-1000/70 to-ink-1000/85" />
      <div className="relative z-10 flex min-h-[200px] flex-col justify-center px-6 py-10 md:min-h-[240px] md:px-10">
        <p className="nfr-label text-fg-2">The core</p>
        <h2 className="font-display mt-3 text-[clamp(34px,5.3vw,78px)] leading-[0.95] text-glow">
          Discipline is the drop.
        </h2>
        <Link
          href="/journal"
          className="nfr-label mt-6 self-start border-b border-fg-1 pb-1 text-fg-1 hover:text-fg-2"
        >
          Read the story →
        </Link>
      </div>
    </section>
  );
}

async function CollectionData({ params }: Props) {
  await connection();
  const { slug } = await params;
  const collections = await getCollections().catch(() => []);
  const match =
    collections.find((c) => c.slug === slug) ||
    fallbackCollections.find((c) => c.slug === slug);

  if (!match) notFound();

  const products = await getCollectionProducts(slug).catch(() => []);
  const presentation = presentCollection(slug);
  const eyebrow = `${presentation.eyebrow}${
    products.length ? ` · ${products.length} pieces` : ""
  }`;

  return (
    <>
      <ShopClient
        products={products}
        mode="collection"
        title={match.name}
        eyebrow={eyebrow}
        tagline={presentation.tagline}
        description={presentation.blurb || match.description}
        heroImage={presentation.image}
        interlude={<CollectionInterlude />}
      />

      {products.length === 0 ? (
        <div className="mx-auto max-w-[var(--content-max)] px-[var(--gutter)] py-12 text-center">
          <p className="text-sm text-fg-3">
            This collection is warming up. Browse the full shop meanwhile.
          </p>
          <Button href="/shop" className="mt-6">
            Shop all
          </Button>
        </div>
      ) : null}
    </>
  );
}
