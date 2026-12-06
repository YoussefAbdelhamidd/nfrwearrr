import Image from "next/image";
import Link from "next/link";
import { assets } from "@/data/assets";
import { formatPrice, products } from "@/data/products";
import { Button } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";

const newDropVisuals = [
  assets.home.newDropHoodie,
  assets.home.newDropPants,
  assets.home.hoodDetail,
] as const;

export default function HomePage() {
  const newDrop = products.filter((p) => p.featured).slice(0, 3);

  return (
    <>
      {/* Desktop hero — clean art on right, live HTML text on left (no baked text) */}
      <section className="relative hidden overflow-hidden border-b border-border lg:block">
        <div className="relative mx-auto grid min-h-[560px] max-w-[1600px] lg:grid-cols-[0.9fr_1.2fr] lg:min-h-[620px]">
          <div className="relative z-10 flex flex-col justify-center bg-background px-16 py-16">
            <p className="animate-fade-up text-[12px] uppercase tracking-[0.22em] text-gold">
              NFR — EST. 2024
            </p>
            <h1
              className="animate-fade-up mt-4 font-display text-[68px] font-normal leading-[0.98] tracking-wide text-gold"
              style={{ animationDelay: "60ms" }}
            >
              FROM KEMET
              <br />
              TO THE
              <br />
              STREETS
            </h1>
            <p
              className="animate-fade-up mt-8 max-w-[380px] font-editorial text-[17px] italic leading-relaxed text-[#d8cfc0]"
              style={{ animationDelay: "120ms" }}
            >
              A modern streetwear house inspired by heritage, identity, and the
              timeless power of Kemet.
            </p>
            <div
              className="animate-fade-up mt-6 h-px w-16 bg-gold/70"
              style={{ animationDelay: "160ms" }}
            />
            <div className="animate-fade-up mt-8" style={{ animationDelay: "200ms" }}>
              <Button href="/shop" className="w-fit">
                ENTER THE UNIVERSE
                <Icon name="arrow-right" size={16} />
              </Button>
            </div>
          </div>

          <div className="relative min-h-[560px]">
            <Image
              src={assets.home.templeComposite.src}
              alt={assets.home.templeComposite.alt}
              fill
              priority
              quality={92}
              className="object-cover object-[55%_center]"
              sizes="(max-width:1280px) 55vw, 900px"
            />
            <div className="pointer-events-none absolute inset-y-0 left-0 w-24 bg-gradient-to-r from-background to-transparent" />
          </div>
        </div>
      </section>

      {/* Mobile hero */}
      <section className="relative flex min-h-[620px] flex-col lg:hidden">
        <div className="absolute inset-0">
          <Image
            src={assets.home.mobileTemple.src}
            alt={assets.home.mobileTemple.alt}
            fill
            priority
            quality={90}
            className="object-cover object-center"
            sizes="100vw"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-black/50 via-black/25 to-background" />
        </div>
        <div className="relative z-10 flex flex-1 flex-col items-center px-5 pb-6 pt-14 text-center">
          <h1 className="max-w-[320px] font-display text-[42px] leading-[0.98] text-gold">
            FROM KEMET TO THE STREETS
          </h1>
          <p className="mt-5 text-[11px] uppercase tracking-[0.2em] text-gold">
            STREETWEAR ROOTED IN EGYPTIAN HERITAGE
          </p>
          <Button href="/shop" className="mt-8">
            ENTER THE UNIVERSE
            <Icon name="arrow-right" size={16} />
          </Button>
          <div className="relative mt-auto h-40 w-full max-w-sm">
            <Image
              src={assets.home.mobileStatue.src}
              alt={assets.home.mobileStatue.alt}
              fill
              quality={90}
              className="object-contain object-bottom"
              sizes="390px"
            />
          </div>
          <div className="mt-3 flex gap-2" aria-hidden>
            <span className="h-2 w-2 rounded-full bg-gold" />
            <span className="h-2 w-2 rounded-full border border-gold" />
            <span className="h-2 w-2 rounded-full border border-gold" />
          </div>
        </div>
      </section>

      <section className="border-t border-border">
        <div className="mx-auto grid max-w-[1440px] gap-10 px-5 py-10 lg:grid-cols-[1.1fr_0.85fr_1.2fr] lg:gap-8 lg:px-8 lg:py-8">
          <div className="relative aspect-[476/326] overflow-hidden bg-surface">
            <Image
              src={assets.home.editorialPortrait.src}
              alt={assets.home.editorialPortrait.alt}
              fill
              quality={90}
              className="object-cover transition-transform duration-300 hover:scale-[1.02]"
              sizes="(max-width:1024px) 100vw, 35vw"
            />
          </div>

          <div className="flex flex-col justify-center border-border py-2 lg:border-r lg:pr-6">
            <p className="text-[11px] uppercase tracking-[0.2em] text-gold">
              OUR PHILOSOPHY
            </p>
            <h2 className="mt-3 font-display text-[36px] leading-tight text-gold md:text-[42px]">
              HERITAGE IN MOTION
            </h2>
            <p className="mt-5 font-editorial text-[16px] italic leading-relaxed text-muted">
              NFR bridges the legacy of Kemet with contemporary street culture —
              creating essentials that carry history, purpose, and presence.
            </p>
            <Link
              href="/about"
              className="mt-6 inline-flex items-center gap-2 text-[12px] uppercase tracking-[0.16em] text-gold hover:text-gold-light"
            >
              OUR STORY
              <Icon name="arrow-right" size={14} />
            </Link>
          </div>

          <div>
            <div className="mb-5 flex items-end justify-between">
              <h2 className="font-display text-[28px] text-gold md:text-[32px]">
                NEW DROP
              </h2>
              <Link
                href="/shop"
                className="inline-flex items-center gap-1 text-[12px] uppercase tracking-[0.14em] text-gold hover:text-gold-light"
              >
                VIEW ALL
                <Icon name="arrow-right" size={14} />
              </Link>
            </div>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
              {newDrop.map((product, i) => {
                const visual = newDropVisuals[i] ?? {
                  src: product.images[0].src,
                  alt: product.images[0].alt,
                };
                return (
                  <Link
                    key={product.id}
                    href={`/product/${product.slug}`}
                    className="group border border-border/80 bg-surface transition-colors hover:border-gold"
                  >
                    <div className="relative aspect-[4/5] overflow-hidden bg-surface-raised">
                      <Image
                        src={visual.src}
                        alt={visual.alt}
                        fill
                        quality={90}
                        className="object-cover transition-transform duration-300 group-hover:scale-[1.02]"
                        sizes="160px"
                      />
                    </div>
                    <div className="flex items-start justify-between gap-2 p-3">
                      <div>
                        <p className="font-display text-sm leading-tight text-foreground">
                          {product.name.replace("NFR ", "")}
                        </p>
                        <p className="mt-1 text-xs text-muted">
                          {formatPrice(product.price, product.currency)}
                        </p>
                      </div>
                      <Icon
                        name="arrow-right"
                        size={14}
                        className="mt-1 text-gold opacity-70 group-hover:opacity-100"
                      />
                    </div>
                  </Link>
                );
              })}
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
