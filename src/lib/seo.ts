import type { Metadata } from "next";
import type { BundleDefinition } from "@/data/bundles";
import type { JournalArticle, Product } from "@/lib/catalog";

export const SITE_URL = "https://nfrwear.com";
export const SITE_NAME = "NFR Wear";
export const SITE_NAME_AR = "نفر وير";
export const BRAND_EMAIL = "youssef@nfrwear.com";

export const DEFAULT_OG_IMAGE = {
  url: `${SITE_URL}/images/og-nfr-wear.jpg`,
  width: 1200,
  height: 630,
  alt: "NFR Wear — Egyptian Heavyweight Streetwear | نفر وير ستريت وير مصري",
} as const;

export const CORE_KEYWORDS: string[] = [
  // English — high-intent Egyptian streetwear terms
  "NFR Wear",
  "NFR streetwear",
  "Egyptian streetwear",
  "streetwear Egypt",
  "Cairo streetwear",
  "Alexandria streetwear",
  "heavyweight hoodie Egypt",
  "double zip-up hoodie Egypt",
  "baggy balloon sweatpants Egypt",
  "heavyweight crewneck Egypt",
  "streetwear bundles Egypt",
  "cash on delivery streetwear Egypt",
  "monochrome streetwear Egypt",
  "480 GSM fleece hoodie Egypt",
  // Arabic — high-intent Egyptian streetwear terms
  "NFR",
  "نفر وير",
  "ملابس ستريت وير مصر",
  "ستريت وير مصري",
  "هودي تقيل مصر",
  "هودي بسوستة مزدوجة",
  "بنطلون سويت بانتس باجي",
  "بنطلون بالون فيت",
  "كرو نك تقيل",
  "باندلز ستريت وير",
  "ملابس شبابي مصر",
  "دفع عند الاستلام مصر",
];

export const NOINDEX_ROBOTS: Metadata["robots"] = {
  index: false,
  follow: false,
  nocache: true,
  googleBot: {
    index: false,
    follow: false,
    noimageindex: true,
  },
};

/** Resolve a site-relative or absolute path to a canonical https://nfrwear.com URL. */
export function absoluteUrl(path: string): string {
  if (!path) return SITE_URL;
  if (/^https?:\/\//i.test(path)) {
    return path
      .replace(/^https?:\/\/(www\.)?nfr-wear\.com/i, SITE_URL)
      .replace(/^https?:\/\/www\.nfrwear\.com/i, SITE_URL);
  }
  const normalized = path.startsWith("/") ? path : `/${path}`;
  return `${SITE_URL}${normalized}`;
}

/** Category-specific bilingual Arabic + English keywords for products. */
export function productBilingualTerms(product: Pick<Product, "slug" | "name" | "categorySlug">): {
  arLabel: string;
  keywords: string[];
} {
  const s = `${product.slug} ${product.name}`.toLowerCase();
  if (s.includes("zip")) {
    return {
      arLabel: "هودي بسوستة مزدوجة تقيل",
      keywords: [
        product.name,
        "double zip-up hoodie Egypt",
        "heavyweight zip hoodie Egypt",
        "heavyweight hoodie Egypt",
        "هودي بسوستة مزدوجة",
        "هودي تقيل مصر",
        "ستريت وير مصري",
        "دفع عند الاستلام مصر",
      ],
    };
  }
  if (s.includes("crewneck")) {
    return {
      arLabel: "كرو نك تقيل",
      keywords: [
        product.name,
        "heavyweight crewneck Egypt",
        "heavyweight crewneck Egypt",
        "black crewneck streetwear Egypt",
        "كرو نك تقيل",
        "سويت شيرت تقيل مصر",
        "ملابس ستريت وير مصر",
        "دفع عند الاستلام مصر",
      ],
    };
  }
  if (s.includes("sweatpant") || product.categorySlug === "sweatpants") {
    return {
      arLabel: "بنطلون سويت بانتس باجي بالون فيت",
      keywords: [
        product.name,
        "baggy balloon sweatpants Egypt",
        "wide leg sweatpants Egypt",
        "heavyweight fleece sweatpants Egypt",
        "بنطلون سويت بانتس باجي",
        "بنطلون بالون فيت",
        "سويت بانتس تقيل مصر",
        "دفع عند الاستلام مصر",
      ],
    };
  }
  return {
    arLabel: "ملابس ستريت وير مصري تقيل",
    keywords: [
      product.name,
      "Egyptian streetwear",
      "heavyweight streetwear Egypt",
      "ملابس ستريت وير مصر",
      "ستريت وير مصري",
      "دفع عند الاستلام مصر",
    ],
  };
}

export type PageMetadataInput = {
  title: string;
  description: string;
  path: string;
  keywords?: string[];
  image?: { url: string; alt?: string; width?: number; height?: number };
  type?: "website" | "article";
  robots?: Metadata["robots"];
  /** Use absolute title without appending the layout template. */
  absoluteTitle?: boolean;
  /** Append the site-wide CORE_KEYWORDS to the page keywords (default true). */
  appendCoreKeywords?: boolean;
};

export function buildPageMetadata({
  title,
  description,
  path,
  keywords,
  image,
  type = "website",
  robots,
  absoluteTitle = false,
  appendCoreKeywords = true,
}: PageMetadataInput): Metadata {
  const canonical = absoluteUrl(path);
  const ogImage = image
    ? {
        url: absoluteUrl(image.url),
        width: image.width ?? 1200,
        height: image.height ?? 630,
        alt: image.alt ?? title,
      }
    : DEFAULT_OG_IMAGE;

  const fullTitle = absoluteTitle ? title : `${title} · ${SITE_NAME}`;

  return {
    title: absoluteTitle ? { absolute: title } : title,
    description,
    keywords: keywords
      ? Array.from(new Set(appendCoreKeywords ? [...keywords, ...CORE_KEYWORDS.slice(0, 10)] : keywords))
      : undefined,
    alternates: {
      canonical,
    },
    openGraph: {
      type,
      siteName: SITE_NAME,
      locale: "en_US",
      alternateLocale: ["ar_EG"],
      url: canonical,
      title: fullTitle,
      description,
      images: [ogImage],
    },
    twitter: {
      card: "summary_large_image",
      title: fullTitle,
      description,
      images: [ogImage.url],
    },
    ...(robots ? { robots } : {}),
  };
}

/* -------------------------------------------------------------------------- */
/* Schema.org JSON-LD Builders                                                */
/* -------------------------------------------------------------------------- */

const EGYPT_SHIPPING_DETAILS = {
  "@type": "OfferShippingDetails",
  shippingDestination: {
    "@type": "DefinedRegion",
    addressCountry: "EG",
  },
  deliveryTime: {
    "@type": "ShippingDeliveryTime",
    handlingTime: {
      "@type": "QuantitativeValue",
      minValue: 1,
      maxValue: 2,
      unitCode: "DAY",
    },
    transitTime: {
      "@type": "QuantitativeValue",
      minValue: 2,
      maxValue: 5,
      unitCode: "DAY",
    },
  },
};

const EGYPT_RETURN_POLICY = {
  "@type": "MerchantReturnPolicy",
  applicableCountry: "EG",
  returnPolicyCategory: "https://schema.org/MerchantReturnFiniteReturnWindow",
  merchantReturnDays: 14,
  returnMethod: "https://schema.org/ReturnByMail",
};

export function organizationJsonLd() {
  return {
    "@context": "https://schema.org",
    "@type": "ClothingStore",
    "@id": `${SITE_URL}/#organization`,
    name: SITE_NAME,
    alternateName: [SITE_NAME_AR, "NFR", "NFR Streetwear"],
    url: SITE_URL,
    logo: `${SITE_URL}/icon.png`,
    image: DEFAULT_OG_IMAGE.url,
    description:
      "Egyptian black-and-white heavyweight streetwear brand. Heavyweight hoodies, double zip-up hoodies, crewnecks, baggy balloon-fit sweatpants, and mix-and-match bundles with Egypt-wide shipping and cash on delivery. براند ستريت وير مصري للملابس التقيلة والهوديز والبنطلونات الباجي.",
    email: BRAND_EMAIL,
    currenciesAccepted: "EGP",
    paymentAccepted: "Cash on Delivery, InstaPay",
    priceRange: "EGP 750 - EGP 1,650",
    address: {
      "@type": "PostalAddress",
      addressLocality: "Alexandria",
      addressCountry: "EG",
    },
    areaServed: {
      "@type": "Country",
      name: "Egypt",
    },
  };
}

export function websiteJsonLd() {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "@id": `${SITE_URL}/#website`,
    url: SITE_URL,
    name: SITE_NAME,
    alternateName: SITE_NAME_AR,
    inLanguage: ["en", "ar"],
    publisher: {
      "@id": `${SITE_URL}/#organization`,
    },
    potentialAction: {
      "@type": "SearchAction",
      target: {
        "@type": "EntryPoint",
        urlTemplate: `${SITE_URL}/shop?q={search_term_string}`,
      },
      "query-input": "required name=search_term_string",
    },
  };
}

export function breadcrumbJsonLd(items: { name: string; path: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      item: absoluteUrl(item.path),
    })),
  };
}

export function productJsonLd(product: Product) {
  const url = absoluteUrl(`/product/${product.slug}`);
  const images = Array.from(
    new Set(
      [
        ...product.images.map((i) => absoluteUrl(i.src)),
        ...(product.cardImage ? [absoluteUrl(product.cardImage.src)] : []),
      ].filter(Boolean),
    ),
  );
  const inStock =
    product.variants.length > 0
      ? product.variants.some((v) => v.inStock)
      : true;
  const prices = product.variants
    .map((v) => v.price)
    .filter((p) => Number.isFinite(p) && p > 0);
  const lowPrice = prices.length > 0 ? Math.min(...prices) : product.price;
  const highPrice = prices.length > 0 ? Math.max(...prices) : product.price;
  const sku = product.variants[0]?.sku ?? product.slug.toUpperCase();
  const { arLabel } = productBilingualTerms(product);

  const offer =
    lowPrice !== highPrice
      ? {
          "@type": "AggregateOffer",
          url,
          priceCurrency: "EGP",
          lowPrice: lowPrice.toFixed(2),
          highPrice: highPrice.toFixed(2),
          offerCount: product.variants.length || 1,
          availability: inStock
            ? "https://schema.org/InStock"
            : "https://schema.org/OutOfStock",
          itemCondition: "https://schema.org/NewCondition",
          seller: { "@id": `${SITE_URL}/#organization` },
          shippingDetails: EGYPT_SHIPPING_DETAILS,
          hasMerchantReturnPolicy: EGYPT_RETURN_POLICY,
        }
      : {
          "@type": "Offer",
          url,
          priceCurrency: "EGP",
          price: lowPrice.toFixed(2),
          availability: inStock
            ? "https://schema.org/InStock"
            : "https://schema.org/OutOfStock",
          itemCondition: "https://schema.org/NewCondition",
          seller: { "@id": `${SITE_URL}/#organization` },
          shippingDetails: EGYPT_SHIPPING_DETAILS,
          hasMerchantReturnPolicy: EGYPT_RETURN_POLICY,
        };

  return {
    "@context": "https://schema.org",
    "@type": "Product",
    "@id": `${url}#product`,
    name: product.name,
    alternateName: `${product.name} — ${arLabel}`,
    description:
      product.description ||
      `${product.name} by NFR Wear — heavyweight Egyptian streetwear (${arLabel}) with Egypt-wide shipping and cash on delivery.`,
    sku,
    url,
    image: images.length > 0 ? images : [DEFAULT_OG_IMAGE.url],
    category: product.category || "Streetwear",
    color: product.colors.map((c) => c.label).join(", ") || undefined,
    material: product.materials.join(", ") || "Heavyweight Fleece",
    brand: {
      "@type": "Brand",
      name: SITE_NAME,
    },
    offers: offer,
  };
}

export function bundleJsonLd(
  bundle: BundleDefinition,
  priceEgp: number,
  inStock = true,
) {
  const url = absoluteUrl(`/bundles/${bundle.slug}`);
  const images = bundle.images.map((i) => absoluteUrl(i.src));
  return {
    "@context": "https://schema.org",
    "@type": "Product",
    "@id": `${url}#bundle`,
    name: `NFR ${bundle.name}`,
    alternateName: `${bundle.name} — باندل ستريت وير نفر وير`,
    description: bundle.description,
    sku: `NFR-BUNDLE-${bundle.slug.toUpperCase()}`,
    url,
    image: images.length > 0 ? images : [DEFAULT_OG_IMAGE.url],
    category: "Streetwear Bundles",
    material: bundle.materials.join(", ") || "Heavyweight Fleece",
    brand: {
      "@type": "Brand",
      name: SITE_NAME,
    },
    offers: {
      "@type": "Offer",
      url,
      priceCurrency: "EGP",
      price: priceEgp.toFixed(2),
      availability: inStock
        ? "https://schema.org/InStock"
        : "https://schema.org/OutOfStock",
      itemCondition: "https://schema.org/NewCondition",
      seller: { "@id": `${SITE_URL}/#organization` },
      shippingDetails: EGYPT_SHIPPING_DETAILS,
      hasMerchantReturnPolicy: EGYPT_RETURN_POLICY,
    },
  };
}

export function collectionPageJsonLd({
  name,
  description,
  path,
  items,
}: {
  name: string;
  description: string;
  path: string;
  items: { name: string; path: string; image?: string; priceEgp?: number }[];
}) {
  const url = absoluteUrl(path);
  return {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    "@id": `${url}#collection`,
    url,
    name,
    description,
    inLanguage: ["en", "ar"],
    isPartOf: { "@id": `${SITE_URL}/#website` },
    mainEntity: {
      "@type": "ItemList",
      numberOfItems: items.length,
      itemListElement: items.map((item, idx) => ({
        "@type": "ListItem",
        position: idx + 1,
        url: absoluteUrl(item.path),
        name: item.name,
        ...(item.image ? { image: absoluteUrl(item.image) } : {}),
      })),
    },
  };
}

export function articleJsonLd(article: JournalArticle) {
  const url = absoluteUrl(`/journal/${article.slug}`);
  return {
    "@context": "https://schema.org",
    "@type": "Article",
    "@id": `${url}#article`,
    headline: article.title,
    description: article.summary,
    image: absoluteUrl(article.image.src),
    url,
    inLanguage: ["en", "ar"],
    author: {
      "@type": "Organization",
      name: SITE_NAME,
      url: SITE_URL,
    },
    publisher: {
      "@id": `${SITE_URL}/#organization`,
    },
    mainEntityOfPage: {
      "@type": "WebPage",
      "@id": url,
    },
  };
}

export function faqPageJsonLd(items: { question: string; answer: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: items.map((item) => ({
      "@type": "Question",
      name: item.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: item.answer,
      },
    })),
  };
}
