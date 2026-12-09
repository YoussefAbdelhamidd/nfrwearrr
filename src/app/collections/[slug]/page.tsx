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
        description={presentation.blurb || match.description}
        heroImage={presentation.image}
      />

      <section className="relative min-h-[320px] overflow-hidden border-y border-line md:min-h-[380px]">
        <Image
          src={assets.home.editorialPortrait.src}
          alt={assets.home.editorialPortrait.alt}
          fill
          quality={88}
          className="object-cover object-center"
          sizes="100vw"
        />
        <div className="absolute inset-0 bg-ink-1000/60" />
        <div className="relative z-10 mx-auto flex min-h-[320px] max-w-[var(--content-max)] flex-col justify-center px-[var(--gutter)] py-16 text-center md:min-h-[380px]">
          <p className="nfr-label text-fg-2">The core</p>
          <h2 className="font-display nfr-display-s mt-3 text-glow md:nfr-display-m">
            Discipline is the drop.
          </h2>
          <div className="mt-8 flex justify-center">
            <Link
              href="/journal"
              className="nfr-label text-fg-1 underline underline-offset-4 hover:text-fg-2"
            >
              Read the story →
            </Link>
          </div>
        </div>
      </section>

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
