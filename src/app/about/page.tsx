import type { Metadata } from "next";
import { buildPageMetadata } from "@/lib/seo";
import Image from "next/image";
import { assets } from "@/data/assets";
import { BrandMark } from "@/components/ui/BrandMark";
import { Button } from "@/components/ui/Button";
import { SmokeBand } from "@/components/ui/Atmosphere";
import { HeroEye } from "@/components/ui/HeroEye";

export const metadata: Metadata = buildPageMetadata({
  title: "About NFR Wear — Egyptian Streetwear Brand | عن نفر وير",
  description:
    "NFR Wear is an Egyptian monochrome heavyweight streetwear brand built on discipline, power, and control — heavyweight hoodies, crewnecks, and baggy sweatpants. عن براند نفر وير للستريت وير المصري.",
  path: "/about",
  keywords: [
    "About NFR Wear",
    "Egyptian streetwear brand",
    "Alexandria streetwear",
    "Cairo streetwear",
    "عن نفر وير",
    "براند ستريت وير مصري",
  ],
});

const pillars = [
  { n: "01", title: "Discipline", copy: "Show up when no one’s watching." },
  { n: "02", title: "Power", copy: "Weight you can feel. Fits that hold." },
  { n: "03", title: "Control", copy: "Monochrome, minimal, intentional." },
];

const craft: { title: string; copy: string; image: { src: string; alt: string }; eye?: boolean }[] = [
  {
    title: "400 GSM",
    copy: "Heavyweight fleece texture.",
    image: assets.photos.fabric1,
  },
  {
    title: "Relaxed fit",
    copy: "Dropped shoulders, boxy body.",
    image: assets.photos.hoodieBlack,
  },
  {
    title: "Made to endure",
    copy: "Double-needle seams. Eye that holds.",
    image: assets.photos.sleeve,
    eye: true,
  },
];

export default function AboutPage() {
  const hero = assets.photos.model1;

  return (
    <>
      <section className="relative min-h-[70vh] overflow-hidden border-b border-line">
        <Image
          src={hero.src}
          alt={hero.alt}
          fill
          priority
          className="object-cover object-center opacity-80"
          sizes="100vw"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-ink-1000 via-ink-1000/55 to-ink-1000/30" />
        <SmokeBand className="bottom-0 left-0 right-0 !absolute" />
        <HeroEye placement="page" priority />
        <div className="relative z-10 mx-auto flex min-h-[70vh] max-w-[var(--content-max)] flex-col justify-end px-[var(--gutter)] pb-16 pt-28">
          <p className="nfr-label text-fg-3">About NFR</p>
          <h1 className="font-display nfr-display-l mt-4 max-w-[14ch] text-glow">
            More than clothing.
          </h1>
          <p className="mt-4 nfr-label text-fg-2">A mindset for the relentless.</p>
        </div>
      </section>

      <section className="mx-auto grid max-w-[var(--content-max)] gap-10 px-[var(--gutter)] py-16 lg:grid-cols-2 lg:gap-16 lg:py-24">
        <div>
          <p className="nfr-label text-fg-3">Our story</p>
          <h2 className="font-display nfr-display-s mt-4 max-w-[16ch] text-glow">
            Born in the shadows. Built for the grind.
          </h2>
        </div>
        <div className="max-w-[680px] space-y-5 text-[16px] leading-[1.7] text-fg-2">
          <p>
            NFR started in Cairo — monochrome pieces cut for people who move with
            intent. We borrow from Kemet’s symbols and discipline, then strip the
            noise until only the silhouette remains.
          </p>
          <p>
            Short paragraphs, 16 px body on 1.7 line-height, 680 px max measure.
            Heritage isn’t costume here; it’s weight, fit, and a code you wear.
          </p>
        </div>
      </section>

      <section className="border-y border-line">
        <div className="mx-auto grid max-w-[var(--content-max)] gap-10 px-[var(--gutter)] py-14 md:grid-cols-3 md:gap-8">
          {pillars.map((p) => (
            <div key={p.n} className="border-t border-line pt-6">
              <p className="font-display text-[28px] text-glow">
                {p.n} {p.title}
              </p>
              <p className="mt-3 text-sm text-fg-2">{p.copy}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-[var(--content-max)] px-[var(--gutter)] py-16">
        <div className="grid gap-4 md:grid-cols-3">
          {craft.map((item) => (
            <figure key={item.title} className="border border-line bg-ink-900">
              <div className="relative aspect-[4/3] overflow-hidden">
                <Image
                  src={item.image.src}
                  alt={item.image.alt}
                  fill
                  className="object-cover"
                  sizes="(max-width:768px) 100vw, 33vw"
                />
                {item.eye ? (
                  <Image
                    src={assets.brand.eye.src}
                    alt=""
                    width={64}
                    height={49}
                    className="absolute end-[18%] top-[34%] w-14 opacity-95 [filter:var(--eye-filter)]"
                  />
                ) : null}
              </div>
              <figcaption className="p-4">
                <p className="nfr-label text-fg-1">{item.title}</p>
                <p className="mt-2 text-sm text-fg-3">{item.copy}</p>
              </figcaption>
            </figure>
          ))}
        </div>
      </section>

      <section className="relative overflow-hidden border-t border-line py-24 text-center">
        <div className="relative z-10 mx-auto max-w-[var(--content-max)] px-[var(--gutter)]">
          <BrandMark height={110} href={null} className="mx-auto justify-center" />
          <h2 className="font-display nfr-display-m mt-8 text-glow">Wear the instinct.</h2>
          <Button href="/shop" className="mt-8">
            Shop the drop →
          </Button>
        </div>
      </section>
    </>
  );
}
