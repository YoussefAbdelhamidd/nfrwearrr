import type { Metadata } from "next";
import Image from "next/image";
import { assets } from "@/data/assets";
import { Button } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";

export const metadata: Metadata = {
  title: "About",
  description: "NFR — from Kemet to the streets. Our story, craft, and symbolism.",
};

export default function AboutPage() {
  return (
    <>
      {/* Mobile hero */}
      <section className="lg:hidden">
        <div className="relative aspect-[4/3]">
          <Image
            src={assets.about.mobileStatue.src}
            alt={assets.about.mobileStatue.alt}
            fill
            priority
            className="object-cover object-top"
            sizes="100vw"
          />
          <div className="nfr-fade-bottom absolute inset-0" />
        </div>
        <div className="px-5 py-10 text-center">
          <p className="text-[11px] uppercase tracking-[0.2em] text-gold">ABOUT NFR</p>
          <h1 className="mt-3 font-display text-[36px] text-gold">HERITAGE IN MOTION</h1>
          <div className="mx-auto mt-4 h-px w-16 bg-gold/70" />
          <p className="mt-5 font-editorial text-base italic leading-relaxed text-muted">
            NFR blends Egypt’s timeless heritage with modern streetwear, creating
            bold, minimal pieces for a new generation.
          </p>
        </div>
        <div className="relative mx-5 aspect-[2/1] overflow-hidden">
          <Image
            src={assets.about.mobileRelief.src}
            alt={assets.about.mobileRelief.alt}
            fill
            className="object-cover"
            sizes="100vw"
          />
        </div>
        <div className="grid grid-cols-3 gap-3 px-5 py-10">
          {[
            { icon: "ankh" as const, label: "HERITAGE ROOTS" },
            { icon: "layers" as const, label: "PREMIUM QUALITY" },
            { icon: "infinity" as const, label: "EVERYDAY WEAR" },
          ].map((item) => (
            <div key={item.label} className="text-center">
              <Icon name={item.icon} className="mx-auto text-gold" />
              <p className="mt-3 text-[10px] uppercase tracking-[0.12em] text-muted">
                {item.label}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Desktop hero — clean portrait art, live HTML text (no baked copy) */}
      <section className="relative hidden overflow-hidden border-b border-border lg:block">
        <div className="relative mx-auto grid min-h-[420px] max-w-[1600px] lg:grid-cols-[0.85fr_1.25fr]">
          <div className="relative z-10 flex flex-col justify-center bg-background px-16 py-14">
            <p className="text-[11px] uppercase tracking-[0.2em] text-gold">
              ABOUT NFR
            </p>
            <h1 className="mt-4 font-display text-[56px] leading-[0.98] text-gold xl:text-[64px]">
              FROM KEMET
              <br />
              TO THE
              <br />
              STREETS
            </h1>
            <p className="mt-6 max-w-md text-[15px] leading-relaxed text-[#d8cfc0]">
              NFR is a modern streetwear house rooted in the legacy of Kemet. We
              draw from the power of our heritage—its wisdom, artistry, and
              resilience—and translate it into contemporary street culture. NFR is
              a bridge between ancient identity and modern self-expression,
              created for a generation that honors where it comes from while
              shaping what’s next.
            </p>
            <Button href="#story" className="mt-8 w-fit">
              OUR STORY
              <Icon name="arrow-right" size={16} />
            </Button>
          </div>
          <div className="relative min-h-[420px]">
            <Image
              src={assets.about.heritagePortrait.src}
              alt={assets.about.heritagePortrait.alt}
              fill
              priority
              quality={92}
              className="object-cover object-[60%_center]"
              sizes="55vw"
            />
            <div className="pointer-events-none absolute inset-y-0 left-0 w-20 bg-gradient-to-r from-background to-transparent" />
          </div>
        </div>
      </section>

      <section id="story" className="border-y border-border">
        <div className="mx-auto grid max-w-[1440px] items-center gap-8 px-5 py-12 lg:grid-cols-[0.85fr_1fr_1.2fr] lg:px-16">
          <h2 className="font-display text-[32px] leading-tight text-gold md:text-[40px]">
            THE BRIDGE BETWEEN PAST AND PRESENT
          </h2>
          <p className="text-[15px] leading-relaxed text-muted">
            NFR exists at the intersection of heritage and street culture. We
            believe identity is power, history is relevant, and style can carry
            that legacy forward. Our philosophy is simple: honor the roots, evolve
            the culture, and create timeless streetwear with meaning.
          </p>
          <div className="relative aspect-[711/163] overflow-hidden">
            <Image
              src={assets.about.pyramids.src}
              alt={assets.about.pyramids.alt}
              fill
              className="object-cover"
              sizes="(max-width:1024px) 100vw, 40vw"
            />
          </div>
        </div>
      </section>

      <section className="mx-auto grid max-w-[1440px] gap-6 px-5 py-12 md:grid-cols-2 lg:grid-cols-4 lg:px-8">
        <div className="relative aspect-[386/206] overflow-hidden">
          <Image
            src={assets.about.embroidery.src}
            alt={assets.about.embroidery.alt}
            fill
            className="object-cover"
            sizes="25vw"
          />
        </div>
        <div className="flex flex-col justify-center py-4">
          <p className="text-[11px] uppercase tracking-[0.2em] text-gold">
            CRAFTSMANSHIP
          </p>
          <h3 className="mt-2 font-display text-[28px] text-gold">BUILT TO LAST</h3>
          <p className="mt-4 text-sm leading-relaxed text-muted">
            Thoughtfully designed, meticulously crafted. We use premium materials,
            refined construction, and a modern fit to create pieces that feel as
            enduring as the culture they’re inspired by.
          </p>
        </div>
        <div className="relative aspect-[304/206] overflow-hidden">
          <Image
            src={assets.about.ankhRelief.src}
            alt={assets.about.ankhRelief.alt}
            fill
            className="object-cover"
            sizes="25vw"
          />
        </div>
        <div className="flex flex-col justify-center py-4">
          <p className="text-[11px] uppercase tracking-[0.2em] text-gold">SYMBOLISM</p>
          <h3 className="mt-2 font-display text-[28px] leading-tight text-gold">
            ANCIENT MEANING, MODERN EXPRESSION
          </h3>
          <p className="mt-4 text-sm leading-relaxed text-muted">
            Our designs draw from the symbols, forms, and stories of Kemet—such as
            the Ankh (life), the winged sun (renewal), and timeless hieroglyphic
            motifs—reinterpreted through the lens of contemporary streetwear.
          </p>
        </div>
      </section>

      <section className="border-t border-border">
        <div className="mx-auto grid max-w-[1440px] items-center gap-10 px-5 py-14 lg:grid-cols-[0.7fr_1fr_1.2fr] lg:px-16">
          <div>
            <h2 className="font-display text-[32px] text-gold">THE MEANING OF NFR</h2>
            <p className="mt-4 font-display text-5xl tracking-[0.08em] text-gold">NFR</p>
          </div>
          <p className="text-[15px] leading-relaxed text-muted">
            Historical etymology and brand naming claims are pending verification
            before publication. Until then, NFR stands for a modern streetwear
            house bridging Kemet heritage with contemporary culture.
          </p>
          <div className="relative aspect-[694/167] overflow-hidden">
            <Image
              src={assets.about.wingedSunRelief.src}
              alt={assets.about.wingedSunRelief.alt}
              fill
              className="object-cover"
              sizes="40vw"
            />
          </div>
        </div>
      </section>
    </>
  );
}
