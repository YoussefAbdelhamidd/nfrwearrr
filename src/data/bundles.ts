import type { Product } from "@/lib/catalog";

export type BundlePieceConfig = {
  /** Short UI label for this piece (e.g. "Top — Crewneck"). */
  label: string;
  /** Product slugs from the live catalog that belong to this piece (each slug is one colorway). */
  productSlugs: string[];
  /** Default colorway slug selected when the shopper opens the bundle. */
  defaultSlug: string;
};

export type BundlePricingConfig = {
  /**
   * Optional fixed bundle price in EGP. Leave null to automatically sum the live
   * API prices of the selected top + bottom (minus discountEgp if set).
   */
  overridePriceEgp?: number | null;
  /**
   * Optional flat discount in EGP subtracted from the combined live price.
   * Currently 0 so the bundle reflects the exact live combined catalog prices
   * until a special bundle discount is configured here.
   */
  discountEgp?: number;
};

export type BundleDefinition = {
  slug: string;
  name: string;
  shortName: string;
  eyebrow: string;
  tagline: string;
  description: string;
  badge: "SET";
  top: BundlePieceConfig;
  bottom: BundlePieceConfig;
  /** Central pricing config — update here to set a custom bundle price or discount anytime. */
  pricing: BundlePricingConfig;
  images: { src: string; alt: string }[];
  highlights: string[];
  materials: string[];
  fit: string[];
};

export const BUNDLES: BundleDefinition[] = [
  {
    slug: "crewneck-sweatpants",
    name: "Crewneck + Sweatpants Bundle",
    shortName: "Crewneck + Pants Set",
    eyebrow: "Mix & Match Set",
    tagline: "Black Crewneck paired with any NFR Sweatpants colorway.",
    description:
      "Build your full NFR uniform. Pair the heavyweight Black Crewneck with your choice of Light Gray, Midnight Blue, or Black baggy sweatpants — pick independent sizes for top and bottom.",
    badge: "SET",
    top: {
      label: "Top — Crewneck",
      productSlugs: ["nfr-black-crewneck"],
      defaultSlug: "nfr-black-crewneck",
    },
    bottom: {
      label: "Bottom — Sweatpants",
      productSlugs: [
        "nfr-black-sweatpants",
        "nfr-midnight-blue-sweatpants",
        "nfr-light-gray-sweatpants",
      ],
      defaultSlug: "nfr-black-sweatpants",
    },
    pricing: {
      overridePriceEgp: null,
      discountEgp: 0,
    },
    images: [
      {
        src: "/images/catalog/ai-nfr-black-crewneck-01.webp",
        alt: "NFR Crewneck and Sweatpants bundle — full black set look 1",
      },
      {
        src: "/images/catalog/ai-nfr-black-crewneck-02.webp",
        alt: "NFR Crewneck and Sweatpants bundle — full set look 2",
      },
      {
        src: "/images/catalog/ai-nfr-black-crewneck-03.webp",
        alt: "NFR Crewneck and Sweatpants bundle — full set look 3",
      },
      {
        src: "/images/catalog/ai-nfr-black-sweatpants-01.webp",
        alt: "NFR Crewneck and Sweatpants bundle — full set look 4",
      },
      {
        src: "/images/catalog/ai-nfr-black-sweatpants-02.webp",
        alt: "NFR Crewneck and Sweatpants bundle — full set look 5",
      },
      {
        src: "/images/catalog/ai-nfr-midnight-blue-sweatpants-01.webp",
        alt: "NFR Crewneck and Sweatpants bundle — full set look 6",
      },
      {
        src: "/images/catalog/ai-nfr-light-gray-sweatpants-01.webp",
        alt: "NFR Crewneck and Sweatpants bundle — navy sweatpants mix look 7",
      },
    ],
    highlights: [
      "Mix & match any sweatpants colorway freely (Black, Midnight Blue, or Light Gray)",
      "Choose different sizes for top and bottom independently",
      "Both pieces added directly to your bag with live stock verification",
    ],
    materials: ["Heavyweight brushed cotton-blend fleece", "Embroidered NFR chest & thigh marks"],
    fit: ["Boxy heavyweight crewneck", "Wide-leg baggy open-hem sweatpants with clean elastic waist"],
  },
  {
    slug: "double-zip-hoodie-sweatpants",
    name: "Double Zip-Up Hoodie + Sweatpants Bundle",
    shortName: "Zip Hoodie + Pants Set",
    eyebrow: "Mix & Match Set",
    tagline: "Burgundy or Black Double Zip-Up Hoodie paired with any NFR Sweatpants.",
    description:
      "Complete the heavyweight shadow fit. Mix Burgundy or Black Double Zip-Up Hoodie with Light Gray, Midnight Blue, or Black sweatpants — choose any colorway and size combination freely.",
    badge: "SET",
    top: {
      label: "Top — Double Zip-Up Hoodie",
      productSlugs: [
        "nfr-burgundy-double-zip-up-hoodie",
        "nfr-black-double-zip-up-hoodie",
      ],
      defaultSlug: "nfr-burgundy-double-zip-up-hoodie",
    },
    bottom: {
      label: "Bottom — Sweatpants",
      productSlugs: [
        "nfr-light-gray-sweatpants",
        "nfr-midnight-blue-sweatpants",
        "nfr-black-sweatpants",
      ],
      defaultSlug: "nfr-light-gray-sweatpants",
    },
    pricing: {
      overridePriceEgp: null,
      discountEgp: 0,
    },
    images: [
      {
        src: "/images/catalog/ai-nfr-burgundy-double-zip-up-hoodie-01.webp",
        alt: "NFR Double Zip-Up Hoodie and Sweatpants bundle — burgundy & light gray look 1",
      },
      {
        src: "/images/catalog/ai-nfr-burgundy-double-zip-up-hoodie-02.webp",
        alt: "NFR Double Zip-Up Hoodie and Sweatpants bundle — burgundy & black mix look 2",
      },
      {
        src: "/images/catalog/ai-nfr-burgundy-double-zip-up-hoodie-03.webp",
        alt: "NFR Double Zip-Up Hoodie and Sweatpants bundle — black zip-up & light gray look 3",
      },
      {
        src: "/images/catalog/ai-nfr-black-double-zip-up-hoodie-01.webp",
        alt: "NFR Double Zip-Up Hoodie and Sweatpants bundle — duo styling look 4",
      },
      {
        src: "/images/catalog/ai-nfr-black-double-zip-up-hoodie-02.webp",
        alt: "NFR Double Zip-Up Hoodie and Sweatpants bundle — black zip-up studio look 5",
      },
      {
        src: "/images/catalog/ai-nfr-black-double-zip-up-hoodie-03.webp",
        alt: "NFR Double Zip-Up Hoodie and Sweatpants bundle — close detail look 6",
      },
    ],
    highlights: [
      "Mix & match Burgundy or Black Double Zip-Up with any sweatpants color",
      "Choose different sizes for top and bottom independently",
      "Both pieces added directly to your bag with live stock verification",
    ],
    materials: ["Heavyweight brushed cotton-blend fleece", "Two-way metal zipper, embroidered NFR logos"],
    fit: ["Relaxed boxy zip-up silhouette", "Wide-leg baggy open-hem sweatpants with clean elastic waist"],
  },
];

export function getBundleBySlug(slug: string): BundleDefinition | null {
  return BUNDLES.find((b) => b.slug === slug) ?? null;
}

export function resolveBundleProducts(bundle: BundleDefinition, allProducts: Product[]) {
  const bySlug = new Map(allProducts.map((p) => [p.slug, p]));
  const tops = bundle.top.productSlugs
    .map((slug) => bySlug.get(slug))
    .filter((p): p is Product => Boolean(p));
  const bottoms = bundle.bottom.productSlugs
    .map((slug) => bySlug.get(slug))
    .filter((p): p is Product => Boolean(p));
  return { tops, bottoms };
}

export function resolveBundlePricing(
  bundle: BundleDefinition,
  topPrice: number,
  bottomPrice: number,
) {
  const combinedPrice = topPrice + bottomPrice;
  const override = bundle.pricing.overridePriceEgp;
  const discount = bundle.pricing.discountEgp ?? 0;

  let finalPrice = combinedPrice;
  if (typeof override === "number" && override > 0) {
    finalPrice = override;
  } else if (discount > 0) {
    finalPrice = Math.max(0, combinedPrice - discount);
  }

  const savings = Math.max(0, combinedPrice - finalPrice);
  return {
    combinedPrice,
    finalPrice,
    savings,
    hasDiscount: savings > 0,
  };
}

export function colorInfoForProduct(product: Product): { label: string; hex: string } {
  const firstColor = product.colors[0];
  if (firstColor) {
    return { label: firstColor.label, hex: firstColor.hex };
  }
  const firstVariant = product.variants[0];
  if (firstVariant) {
    return { label: firstVariant.colorName, hex: firstVariant.colorHex };
  }
  return { label: product.name, hex: "#111111" };
}
