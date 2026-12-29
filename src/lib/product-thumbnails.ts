/**
 * Hero-style garment-only cutout thumbnails (transparent WebP, 1200x1200)
 * used on product cards across the store. Product detail pages use the
 * garment-only multi-angle gallery (product.images).
 *
 * Keyed by product slug. Products without a custom cutout fall back to the
 * product's regular card/API image.
 */
export const PRODUCT_THUMBNAILS: Record<string, string> = {
  "nfr-light-gray-sweatpants": "/images/thumbnails/nfr-light-gray-sweatpants.webp",
  "nfr-midnight-blue-sweatpants": "/images/thumbnails/nfr-midnight-blue-sweatpants.webp",
  "nfr-black-crewneck": "/images/thumbnails/nfr-black-crewneck.webp",
  "nfr-black-sweatpants": "/images/thumbnails/nfr-black-sweatpants.webp",
  "nfr-burgundy-double-zip-up-hoodie": "/images/thumbnails/nfr-burgundy-double-zip-up-hoodie.webp",
  "nfr-black-double-zip-up-hoodie": "/images/thumbnails/nfr-black-double-zip-up-hoodie.webp",
};

type CardProduct = {
  slug: string;
  name?: string;
  images: { src: string; alt: string }[];
  cardImage?: { src: string; alt: string };
};

export type CardVisual = { src: string; alt: string; cutout: boolean };

/** Image to show on a product card: custom floating cutout when available, else the API image. */
export function getProductCardVisual(product: CardProduct): CardVisual | null {
  const fallback = product.cardImage ?? product.images[0];
  const thumb = PRODUCT_THUMBNAILS[product.slug];
  if (thumb) {
    return {
      src: thumb,
      alt: fallback?.alt || product.name || "",
      cutout: true,
    };
  }
  return fallback ? { src: fallback.src, alt: fallback.alt, cutout: false } : null;
}

/** Dark studio backdrop behind floating cutouts (matches the hero smoke look). */
export const CUTOUT_BACKDROP_CLASS =
  "bg-white/[0.02] [background-image:radial-gradient(ellipse_at_50%_45%,rgba(255,255,255,0.08)_0%,rgba(255,255,255,0.02)_45%,transparent_72%)]";

/** Image classes for a floating cutout inside a card. */
export const CUTOUT_IMAGE_CLASS =
  "object-contain p-[9%] drop-shadow-[0_18px_28px_rgba(0,0,0,0.65)] transition-transform duration-[var(--dur-base)] ease-[var(--ease)] group-hover:-translate-y-1 group-hover:scale-[1.05] md:p-[11%]";
