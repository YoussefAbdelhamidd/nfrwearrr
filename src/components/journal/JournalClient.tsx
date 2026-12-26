import Image from "next/image";
import { assets } from "@/data/assets";
import { journalManifesto as m } from "@/data/journal";
import { Button } from "@/components/ui/Button";
import { HeroEye } from "@/components/ui/HeroEye";

/**
 * /journal — NFRWEAR brand manifesto, laid out as a dark-luxury editorial
 * feature. The English copy comes verbatim from `journalManifesto`; Arabic
 * visitors get the translation through the site-wide dictionary in
 * `src/lib/translations.ts`.
 */
export function JournalClient() {
  return (
    <article className="pb-20 md:pb-28">
      {/* Editorial hero */}
      <header className="relative overflow-hidden border-b border-line">
        <div className="absolute inset-0" aria-hidden>
          <Image
            src={assets.photos.fabric2}
            alt=""
            fill
            priority
            quality={88}
            className="object-cover opacity-[0.22] grayscale"
            sizes="100vw"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-ink-1000/40 via-ink-1000/70 to-ink-1000" />
        </div>
        <HeroEye placement="page" priority className="opacity-[0.32] md:opacity-[0.4]" />

        <div className="relative z-10 mx-auto max-w-[var(--content-max)] px-[var(--gutter)] pb-14 pt-14 md:pb-24 md:pt-24">
          <div className="flex items-center gap-4">
            <span className="nfr-label text-fg-1">{m.brand}</span>
            <span className="h-px w-12 bg-line-strong md:w-20" aria-hidden />
            <span className="nfr-label text-fg-3">The journal</span>
          </div>

          <h1 className="font-display mt-8 max-w-[12ch] text-[clamp(52px,15vw,76px)] leading-[0.92] text-glow md:mt-10 md:text-[clamp(88px,10.5vw,156px)]">
            {m.headline}
          </h1>

          <p className="mt-8 max-w-2xl text-[18px] leading-relaxed text-fg-1 md:mt-10 md:text-[24px]">
            {m.lead}
          </p>
        </div>
      </header>

      {/* Story */}
      <div className="mx-auto max-w-[760px] px-[var(--gutter)] pt-14 md:pt-20">
        <div className="space-y-8 md:space-y-10">
          {m.paragraphs.map((paragraph, index) => (
            <p
              key={paragraph}
              className={
                index === 0
                  ? "text-[18px] leading-[1.75] text-fg-1 md:text-[21px]"
                  : "text-[16px] leading-[1.8] text-fg-2 md:text-[18px]"
              }
            >
              {paragraph}
            </p>
          ))}
        </div>

        {/* Statements */}
        <div className="mt-14 border-y border-line py-10 text-center md:mt-20 md:py-14">
          {m.statements.map((line) => (
            <p
              key={line}
              className="font-display mx-auto max-w-[22ch] text-[30px] leading-[1.08] text-glow md:text-[46px]"
            >
              {line}
            </p>
          ))}
        </div>

        <p className="mt-14 text-center text-[19px] leading-relaxed text-fg-1 md:mt-20 md:text-[24px]">
          {m.closing}
        </p>
      </div>

      {/* Closing signature */}
      <footer className="relative mx-auto mt-16 max-w-[var(--content-max)] px-[var(--gutter)] md:mt-24">
        <div className="relative overflow-hidden border border-line px-6 py-14 text-center md:py-20">
          <HeroEye
            placement="page"
            className="!start-1/2 !end-auto !top-1/2 !w-[min(80vw,520px)] -translate-x-1/2 -translate-y-1/2 opacity-[0.14] rtl:translate-x-1/2"
          />
          <div className="relative z-10">
            <p className="font-display text-[clamp(40px,11vw,64px)] leading-[0.94] text-glow md:text-[clamp(64px,7.5vw,112px)]">
              {m.refrain}
            </p>
            <div className="mx-auto mt-8 h-px w-16 bg-line-strong" aria-hidden />
            <p className="nfr-label mt-8 text-fg-1 md:text-[14px]">{m.signature}</p>

            <div className="mt-10 flex flex-col items-center justify-center gap-3 sm:flex-row md:mt-12">
              <Button href="/collections/shadow-combat" variant="primary">
                Explore the collection →
              </Button>
              <Button href="/shop" variant="secondary">
                Shop all →
              </Button>
            </div>
          </div>
        </div>
      </footer>
    </article>
  );
}
