import type { Metadata } from "next";
import Image from "next/image";
import { assets } from "@/data/assets";
import { BrandMark } from "@/components/ui/BrandMark";
import { Button } from "@/components/ui/Button";
import { SmokeBand } from "@/components/ui/Atmosphere";

export const metadata: Metadata = {
  title: "About",
  description: "More than clothing — a mindset for the relentless.",
};

const pillars = [
  { n: "01", title: "Discipline", copy: "Show up when no one’s watching." },
  { n: "02", title: "Power", copy: "Weight you can feel. Fits that hold." },
  { n: "03", title: "Control", copy: "Monochrome, minimal, intentional." },
];

const craft = [
  {
    title: "400 GSM",
    copy: "Heavyweight fleece texture.",
    image: assets.pack.craft[0],
  },
  {
    title: "Oversized",
    copy: "Dropped shoulders, boxy body.",
    image: assets.pack.craft[1],
  },
  {
    title: "Made to endure",
    copy: "Double-needle seams. Eye that holds.",
    image: assets.pack.craft[2],
  },
];

export default function AboutPage() {
  const hero = assets.pack.aboutHero;
  const storyImage = assets.pack.aboutHero;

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
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-40">
          <SmokeBand variant="bottom" />
        </div>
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
        <div className="relative mb-10 hidden aspect-[21/7] overflow-hidden border border-line md:block">
          <Image
            src={storyImage.src}
            alt={storyImage.alt}
            fill
            className="object-cover object-[60%_center] grayscale"
            sizes="1200px"
          />
        </div>
        <div className="grid gap-4 md:grid-cols-3">
          {craft.map((item) => (
            <figure key={item.title} className="border border-line bg-ink-900">
              <div className="relative aspect-[4/3] overflow-hidden">
                <Image
                  src={item.image.src}
                  alt={item.image.alt}
                  fill
                  className="object-cover grayscale"
                  sizes="(max-width:768px) 100vw, 33vw"
                />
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
        <div className="pointer-events-none absolute inset-0">
          <SmokeBand variant="bottom" />
        </div>
        <div className="relative z-10 mx-auto max-w-[var(--content-max)] px-[var(--gutter)]">
          <BrandMark size={36} href={null} className="mx-auto justify-center" />
          <h2 className="font-display nfr-display-m mt-8 text-glow">Wear the instinct.</h2>
          <Button href="/shop" className="mt-8">
            Shop the drop →
          </Button>
        </div>
      </section>
    </>
  );
}
