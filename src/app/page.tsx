import Image from "next/image";
import Link from "next/link";
import { Suspense } from "react";
import { connection } from "next/server";
import { assets } from "@/data/assets";
import { getProducts } from "@/lib/catalog-data";
import { Button } from "@/components/ui/Button";
import { SmokeBand } from "@/components/ui/Atmosphere";
import { ProductCard } from "@/components/shop/ProductCard";

const editorialBlocks = [
  {
    title: "The NFR Code",
    body: "More than clothing — a mindset for the relentless.",
    href: "/journal",
    cta: "Read the journal →",
    image: assets.photos.fabric1,
    eye: false,
  },
  {
    title: "Built Different",
    body: "Oversized fits. Heavyweight premiums. Made to endure.",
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
    eye: true,
  },
] as const;

export default function HomePage() {
  return (
    <>
      {/* Hero — full-bleed, brand first */}
      <section className="relative min-h-[min(92vh,820px)] overflow-hidden border-b border-line">
        <div className="absolute inset-0">
          <Image
            src={assets.photos.heroHoodie.src}
            alt={assets.photos.heroHoodie.alt}
            fill
            priority
            quality={92}
            className="object-cover object-[64%_center] md:object-[60%_center]"
            sizes="100vw"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-ink-1000/80 via-ink-1000/40 to-transparent md:from-ink-1000 md:via-ink-1000/55" />
          <div className="absolute inset-0 bg-gradient-to-t from-ink-1000 via-transparent to-ink-1000/40" />
          <SmokeBand className="bottom-0 left-0 right-0 !absolute" />
        </div>

        <div className="relative z-10 mx-auto flex min-h-[min(92vh,820px)] max-w-[var(--content-max)] flex-col justify-end px-[var(--gutter)] pb-14 pt-28 md:justify-center md:pb-24 md:pt-20">
          <p className="animate-fade-up nfr-label text-fg-2">NFR Streetwear</p>
          <h1 className="animate-fade-up font-display nfr-display-xl mt-4 max-w-[14ch] text-glow">
            Made to dominate
          </h1>
          <p
            className="animate-fade-up mt-5 max-w-md text-[13px] font-semibold uppercase tracking-[0.18em] text-fg-2 md:text-[14px]"
            style={{ animationDelay: "80ms" }}
          >
            Shadow-driven streetwear for a higher instinct.
          </p>
          <div
            className="animate-fade-up mt-8 flex w-full max-w-md flex-col gap-3 sm:max-w-none sm:flex-row"
            style={{ animationDelay: "140ms" }}
          >
            <Button href="/shop" className="w-full sm:w-auto">
              Shop the drop →
            </Button>
            <Button href="/collections" variant="secondary" className="w-full sm:w-auto">
              Explore collection →
            </Button>
          </div>
        </div>
      </section>

      {/* Featured products */}
      <section className="border-b border-line">
        <div className="mx-auto max-w-[var(--content-max)] px-[var(--gutter)] py-12 md:py-16">
          <div className="mb-8 flex items-end justify-between gap-4 border-b border-line pb-4">
            <h2 className="nfr-label text-fg-1">Featured products</h2>
            <Link
              href="/shop"
              className="nfr-label text-fg-2 transition-colors hover:text-fg-1"
            >
              View all →
            </Link>
          </div>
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

      {/* Shadow Combat banner */}
      <section className="relative min-h-[420px] overflow-hidden border-b border-line md:min-h-[520px]">
        <div className="absolute inset-0">
          <Image
            src={assets.photos.model1.src}
            alt={assets.photos.model1.alt}
            fill
            quality={90}
            className="object-cover object-[70%_18%]"
            sizes="100vw"
          />
          <div className="absolute inset-0 bg-ink-1000/35 md:bg-gradient-to-r md:from-ink-1000 md:via-ink-1000/45 md:to-transparent" />
        </div>
        <div className="relative z-10 mx-auto flex min-h-[420px] max-w-[var(--content-max)] flex-col justify-center px-[var(--gutter)] py-16 text-center md:min-h-[520px] md:text-left">
          <p className="nfr-label text-fg-2">New collection</p>
          <h2 className="font-display nfr-display-l mt-3 text-glow">Shadow Combat</h2>
          <p className="mt-4 nfr-label text-fg-2">Discipline / Power / Control</p>
          <div className="mt-8 flex justify-center md:justify-start">
            <Button href="/collections" variant="secondary">
              Explore the collection →
            </Button>
          </div>
        </div>
      </section>

      {/* Editorial trio */}
      <section className="border-b border-line">
        <div className="mx-auto grid max-w-[var(--content-max)] gap-0 md:grid-cols-3">
          {editorialBlocks.map((block) => (
            <Link
              key={block.title}
              href={block.href}
              className="group relative min-h-[320px] overflow-hidden border-b border-line last:border-b-0 md:border-b-0 md:border-r md:last:border-r-0 md:min-h-[420px]"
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
                  height={55}
                  className="absolute right-[16%] top-[30%] w-20 [filter:var(--eye-filter)]"
                />
              ) : null}
              <div className="absolute inset-0 bg-gradient-to-t from-ink-1000 via-ink-1000/55 to-ink-1000/15" />
              <div className="absolute inset-x-0 bottom-0 p-6 md:p-8">
                <h3 className="font-display text-[28px] leading-none text-glow md:text-[32px]">
                  {block.title}
                </h3>
                <p className="mt-3 max-w-xs text-sm leading-relaxed text-fg-2">
                  {block.body}
                </p>
                <span className="nfr-label mt-5 inline-block text-fg-1">
                  {block.cta}
                </span>
              </div>
            </Link>
          ))}
        </div>
      </section>
    </>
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
