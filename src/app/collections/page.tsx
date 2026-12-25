import type { Metadata } from "next";
import { buildPageMetadata } from "@/lib/seo";
import Image from "next/image";
import Link from "next/link";
import { Suspense } from "react";
import { connection } from "next/server";
import { redirect } from "next/navigation";
import { fallbackCollections, presentCollection } from "@/data/collections";
import { assets } from "@/data/assets";
import { HeroEye } from "@/components/ui/HeroEye";
import { getCollectionProducts, getCollections } from "@/lib/catalog-data";
import type { CollectionSummary } from "@/lib/catalog";
import { CollectionsSkeleton } from "@/components/ui/Skeletons";

export const metadata: Metadata = buildPageMetadata({
  title: "Collections — Heavyweight Streetwear Drops | الكولكشن",
  description:
    "Explore NFR Wear collections — monochrome Egyptian heavyweight streetwear capsules crafted in limited drops. تصفح كولكشن نفر وير للملابس الستريت وير المصرية.",
  path: "/collections",
  keywords: [
    "NFR Wear collections",
    "Egyptian streetwear drops",
    "كولكشن ستريت وير مصر",
    "ملابس ستريت وير مصر",
  ],
});

export default function CollectionsPage({
  searchParams,
}: {
  searchParams: Promise<{ collection?: string }>;
}) {
  return (
    <Suspense
      fallback={
        <CollectionsSkeleton />
      }
    >
      <CollectionsIndex searchParams={searchParams} />
    </Suspense>
  );
}

async function CollectionsIndex({
  searchParams,
}: {
  searchParams: Promise<{ collection?: string }>;
}) {
  await connection();
  const { collection } = await searchParams;
  if (collection) {
    redirect(`/collections/${encodeURIComponent(collection)}`);
  }

  const apiCollections = await getCollections();
  const collections: CollectionSummary[] =
    apiCollections.length > 0 ? apiCollections : [...fallbackCollections];

  const withCounts = await Promise.all(
    collections.map(async (item) => {
      const products = await getCollectionProducts(item.slug).catch(() => []);
      return { ...item, count: products.length };
    }),
  );

  const featured =
    withCounts.find((c) => presentCollection(c.slug).featured) ?? withCounts[0];
  const rest = withCounts.filter((c) => c.slug !== featured?.slug);

  return (
    <div className="relative overflow-hidden">
      <HeroEye placement="page" />
      <div className="relative z-10 mx-auto max-w-[var(--content-max)] px-[var(--gutter)] pb-16 pt-10 md:pt-12">
        <nav aria-label="Breadcrumb" className="nfr-label text-fg-3">
          <ol className="flex gap-2">
            <li>
              <Link href="/" className="hover:text-fg-1">
                Home
              </Link>
            </li>
            <li aria-hidden>/</li>
            <li className="text-fg-2">Collections</li>
          </ol>
        </nav>

        <h1 className="font-display nfr-display-m mt-6 text-glow">Collections</h1>
        <p className="mt-3 text-sm text-fg-3 md:text-[15px]">
          Every drop has a code. Pick yours.
        </p>

        {featured ? (
          <CollectionCard
            collection={featured}
            count={featured.count}
            featured
            className="mt-8 min-h-[380px] md:min-h-[520px] lg:min-h-[620px]"
          />
        ) : null}

        {rest.length > 0 ? (
          <div className="mt-4 grid gap-4 md:grid-cols-2">
            {rest.map((item) => (
              <CollectionCard
                key={item.slug}
                collection={item}
                count={item.count}
                className="min-h-[320px] md:min-h-[440px] lg:min-h-[500px]"
              />
            ))}
          </div>
        ) : null}
      </div>
    </div>
  );
}

function CollectionCard({
  collection,
  count,
  featured = false,
  className = "",
}: {
  collection: CollectionSummary;
  count: number;
  featured?: boolean;
  className?: string;
}) {
  const presentation = presentCollection(collection.slug);
  return (
    <Link
      href={`/collections/${collection.slug}`}
      className={`group relative block overflow-hidden border border-line ${className}`}
    >
      <Image
        src={presentation.image.src}
        alt={presentation.image.alt}
        fill
        quality={90}
        className="object-cover transition-transform duration-[var(--dur-base)] group-hover:scale-[1.03]"
        sizes={featured ? "100vw" : "50vw"}
      />
      {presentation.eyeMark ? (
        <Image
          src={assets.brand.eye.src}
          alt=""
          width={96}
          height={74}
          className="absolute left-1/2 top-[38%] w-[18%] max-w-[120px] -translate-x-1/2 [filter:var(--eye-filter)]"
        />
      ) : null}
      <div className="absolute inset-0 bg-gradient-to-t from-ink-1000 via-ink-1000/50 to-ink-1000/20" />
      <div className="absolute inset-0 flex flex-col justify-end p-6 md:p-8">
        <p className="nfr-label text-fg-2">{presentation.eyebrow}</p>
        <h2
          className={`font-display text-glow ${
            featured ? "nfr-display-l mt-3" : "mt-2 text-[40px] leading-none md:text-[52px]"
          }`}
        >
          {collection.name}
        </h2>
        <p className="mt-3 nfr-label text-fg-2">
          {presentation.tagline || collection.description}
        </p>
        <div className="mt-6 flex items-center gap-6">
          {count > 0 ? <span className="nfr-label text-fg-3">{count} pieces</span> : null}
          <span className="nfr-label border-b border-fg-1 pb-1 text-fg-1 transition-shadow group-hover:shadow-[0_6px_10px_-8px_#fff]">
            Explore →
          </span>
        </div>
      </div>
    </Link>
  );
}
