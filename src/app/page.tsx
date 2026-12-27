import type { Metadata } from "next";
import { buildPageMetadata, CORE_KEYWORDS } from "@/lib/seo";

export const metadata: Metadata = buildPageMetadata({
  title: "NFR Wear — Egyptian Heavyweight Streetwear | نفر وير",
  absoluteTitle: true,
  description:
    "NFR Wear — Egyptian black-and-white heavyweight streetwear. Shop heavyweight double zip-up hoodies, crewnecks, baggy balloon sweatpants & mix-and-match bundles with Egypt-wide shipping and cash on delivery. ملابس ستريت وير مصري تقيلة.",
  path: "/",
  keywords: CORE_KEYWORDS,
});

import Image from "next/image";
import Link from "next/link";
import { Suspense } from "react";
import { connection } from "next/server";
import { assets } from "@/data/assets";
import { getProducts } from "@/lib/catalog-data";
import { Button } from "@/components/ui/Button";
import { SmokeBand } from "@/components/ui/Atmosphere";
import { HeroEye } from "@/components/ui/HeroEye";
import { ProductCard } from "@/components/shop/ProductCard";
import { BundleCard } from "@/components/bundles/BundleCard";
import { BUNDLES } from "@/data/bundles";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { NewsletterBand } from "@/components/home/NewsletterBand";

const editorialBlocks = [
  {
    title: "FROM KEMET TO THE STREETS.",
    body: "Our roots are ancient. Our style is timeless.",
    href: "/journal",
    cta: "Read the journal →",
    image: assets.photos.fabric1,
    eye: false,
  },
  {
    title: "Built Different",
    body: "Relaxed fits. Heavyweight premiums. Made to endure.",
    href: "/about",
    cta: "Learn more →",
    image: assets.photos.fabric2,
    eye: false,
  },
  {
    title: "480 GSM Fleece",
    body: "Brushed interior, double-needle seams.",
    href: "/shop",
    cta: "Shop core →",
    image: assets.photos.sleeve,
    eye: false,
  },
] as const;

export default function HomePage() {
  return (
    <>
      {/* Hero — layered: smoke → Horus eye → hoodie → copy */}
      <section className="relative overflow-hidden border-b border-line md:min-h-[min(92vh,820px)]">
        <div className="absolute inset-0" aria-hidden>
          <SmokeBand className="bottom-0 left-0 right-0 !absolute !h-[55%] !opacity-55 md:!h-[62%] md:!opacity-65" />
          <HeroEye placement="home" priority />

          {/* Mobile: crewneck mid-right; desktop: centered */}
          <div className="pointer-events-none absolute end-[-22%] top-[8%] z-[2] w-[min(72vw,310px)] md:start-[58%] md:end-auto md:top-1/2 md:w-[min(48vw,705px)] md:-translate-x-1/2 rtl:md:translate-x-1/2 md:-translate-y-[46%]">
            <Image
              src={assets.photos.heroCrewneck.src}
              alt={assets.photos.heroCrewneck.alt}
              width={assets.photos.heroCrewneck.width}
              height={assets.photos.heroCrewneck.height}
              priority
              quality={95}
              className="h-auto w-full select-none drop-shadow-[0_0_48px_rgba(255,255,255,0.12)]"
              sizes="(max-width:768px) 88vw, 58vw"
            />
          </div>

          {/* Soft left wash for copy */}
          <div className="absolute inset-y-0 start-0 z-[3] w-[70%] bg-gradient-to-r rtl:bg-gradient-to-l from-ink-1000/80 via-ink-1000/45 to-transparent md:w-[52%] md:from-ink-1000/75 md:via-ink-1000/25" />
        </div>

        <div className="relative z-10 mx-auto flex max-w-[var(--content-max)] flex-col justify-start px-[var(--gutter)] pb-10 pt-6 md:min-h-[min(92vh,820px)] md:justify-center md:pb-24 md:pt-20">
          <div className="max-w-[15.5rem] md:max-w-[42rem]">
            <p className="animate-fade-up nfr-label text-fg-2">NFR Streetwear</p>
            <h1 className="animate-fade-up font-display mt-3 text-[clamp(40px,11vw,56px)] leading-[0.92] text-glow md:mt-4 md:text-[length:var(--display-l)] md:leading-[0.92]">
              Made to dominate
            </h1>
            <p
              className="animate-fade-up mt-4 max-w-[14rem] text-[11px] font-semibold uppercase leading-relaxed tracking-[0.16em] text-fg-2 md:mt-5 md:max-w-none md:text-[13px] md:tracking-[0.18em]"
              style={{ animationDelay: "80ms" }}
            >
              Shadow-driven streetwear for a higher instinct.
            </p>
            <div
              className="animate-fade-up mt-7 flex w-full max-w-[220px] flex-col gap-3 md:mt-8 md:max-w-none md:flex-row"
              style={{ animationDelay: "140ms" }}
            >
              <Button href="/shop" className="w-full whitespace-nowrap md:w-auto">
                Shop the drop →
              </Button>
              <Button href="/collections" variant="secondary" className="w-full whitespace-nowrap md:w-auto">
                Explore collection →
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* Featured products */}
      <section>
        <div className="mx-auto max-w-[var(--content-max)] px-[var(--gutter)] pb-10 pt-12 md:pb-14 md:pt-16">
          <SectionHeader title="Featured products" href="/shop" />
          <Suspense
            fallback={
              <div className="grid grid-cols-2 gap-4 md:grid-cols-4 md:gap-5">
                {Array.from({ length: 4 }).map((_, i) => (
                  <div key={i} className="aspect-[3/4] bg-ink-900" />
                ))}
              </div>
            }
          >
            <FeaturedProducts />
          </Suspense>
        </div>
      </section>

      {/* Bundles — directly under the featured products */}
      <section>
        <div className="mx-auto max-w-[var(--content-max)] px-[var(--gutter)] pb-12 pt-2 md:pb-16 md:pt-4">
          <SectionHeader title="Bundles" href="/bundles" linkLabel="View all bundles →" />
          <Suspense
            fallback={
              <div className="grid grid-cols-1 gap-6 md:grid-cols-2 md:gap-8">
                <div className="aspect-[3/4] animate-pulse border border-line bg-ink-900" />
                <div className="aspect-[3/4] animate-pulse border border-line bg-ink-900" />
              </div>
            }
          >
            <FeaturedBundles />
          </Suspense>
        </div>
      </section>

      {/* Shadow Combat banner: bordered card inside the gutter */}
      <section className="mx-auto max-w-[var(--content-max)] px-[var(--gutter)]">
        <div className="relative min-h-[560px] overflow-hidden border border-line md:min-h-[600px]">
          <Image
            src={assets.photos.bannerSets.src}
            alt={assets.photos.bannerSets.alt}
            fill
            quality={90}
            className="object-cover object-[62%_18%] md:object-[70%_18%]"
            sizes="(max-width:1440px) 100vw, 1440px"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-ink-1000/90 via-ink-1000/35 via-40% to-transparent to-70% md:bg-gradient-to-r rtl:md:bg-gradient-to-l md:from-ink-1000 md:via-ink-1000/45 md:via-50% md:to-100% md:to-transparent" />
          <HeroEye placement="page" />
          <div className="relative z-10 flex min-h-[560px] flex-col justify-end p-6 md:min-h-[600px] md:justify-center md:px-12 md:py-16">
            <div>
              <p className="nfr-label text-fg-2">New collection</p>
              <h2 className="font-display nfr-display-l mt-3 text-glow">Shadow Combat</h2>
              <p className="mt-4 nfr-label text-fg-2">Discipline / Power / Control</p>
            </div>
            <div className="mt-8">
              <Button href="/collections/shadow-combat" variant="secondary" className="w-full md:w-auto">
                Explore the collection →
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* Editorial trio: three bordered cards */}
      <section className="mx-auto max-w-[var(--content-max)] px-[var(--gutter)] pt-4 md:pt-5">
        <div className="grid grid-cols-[minmax(0,1fr)] gap-4 md:grid-cols-3 md:gap-5">
          {editorialBlocks.map((block) => (
            <Link
              key={block.title}
              href={block.href}
              className="group relative min-h-[290px] overflow-hidden border border-line transition-shadow hover:shadow-[var(--glow-outline)] md:min-h-[320px]"
            >
              <Image
                src={block.image.src}
                alt={block.image.alt}
                fill
                quality={88}
                className="object-cover transition-transform duration-[var(--dur-base)] group-hover:scale-[1.04]"
                sizes="(max-width:768px) 100vw, 33vw"
              />
              {block.eye ? (
                <Image
                  src={assets.brand.eye.src}
                  alt=""
                  width={72}
                  height={44}
                  className="absolute end-[16%] top-[24%] w-20 [filter:var(--eye-filter)]"
                />
              ) : null}
              <div className="absolute inset-0 bg-gradient-to-t from-ink-1000 via-ink-1000/45 to-transparent" />
              <div className="absolute inset-x-0 bottom-0 p-5 md:p-6">
                <h3 className="nfr-label text-fg-1">{block.title}</h3>
                <p className="mt-3 max-w-xs text-sm leading-relaxed text-fg-2">{block.body}</p>
                <span className="nfr-label mt-4 inline-block text-fg-1 underline-offset-4 group-hover:underline">
                  {block.cta}
                </span>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Inline newsletter band (design section 13) */}
      <section className="mx-auto max-w-[var(--content-max)] px-[var(--gutter)] pb-16 pt-12 md:pb-24 md:pt-16">
        <NewsletterBand />
      </section>
    </>
  );
}

async function FeaturedBundles() {
  await connection();
  const products = await getProducts();
  return (
    <div className="grid grid-cols-1 gap-6 md:grid-cols-2 md:gap-8">
      {BUNDLES.map((bundle) => (
        <BundleCard key={bundle.slug} bundle={bundle} products={products} />
      ))}
    </div>
  );
}

async function FeaturedProducts() {
  await connection();
  const products = await getProducts();
  const featured = products.filter((product) => product.featured).slice(0, 4);
  const list = featured.length > 0 ? featured : products.slice(0, 4);

  if (list.length === 0) {
    return <p className="text-sm text-fg-3">No products are published yet.</p>;
  }

  return (
    <div className="grid grid-cols-2 gap-4 md:grid-cols-4 md:gap-5">
      {list.map((product, index) => (
        <ProductCard key={product.id} product={product} priority={index < 2} />
      ))}
    </div>
  );
}
