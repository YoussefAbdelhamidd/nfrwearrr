export type ProductColor = {
  id: string;
  label: string;
  hex: string;
};

export type Product = {
  id: string;
  slug: string;
  name: string;
  eyebrow: string;
  /** Provisional display price until verified catalog pricing is provided */
  price: number;
  currency: "USD" | "EGP";
  category: "Hoodies" | "Sweatpants" | "Sets" | "Accessories";
  colors: ProductColor[];
  sizes: string[];
  description: string;
  details: string[];
  materials: string[];
  fit: string[];
  images: { src: string; alt: string }[];
  /** Prefer for shop grid cards when different from gallery lead */
  cardImage?: { src: string; alt: string };
  /** Local approved GLB when available; falls back to 2D imagery */
  glbSrc?: string;
  badge?: "NEW" | "SET";
  featured?: boolean;
};

export const products: Product[] = [
  {
    id: "essential-hoodie-black",
    slug: "nfr-essential-hoodie",
    name: "NFR ESSENTIAL HOODIE",
    eyebrow: "NFR — ESSENTIALS",
    price: 129,
    currency: "USD",
    category: "Hoodies",
    colors: [
      { id: "black", label: "Black", hex: "#0a0a0a" },
      { id: "heather", label: "Heather Grey", hex: "#6b6b6b" },
    ],
    sizes: ["XS", "S", "M", "L", "XL", "XXL"],
    description:
      "A modern essential hoodie rooted in Kemet-inspired design. Soft fleece handfeel with a clean silhouette made for everyday wear.",
    details: [
      "Heavyweight fleece construction",
      "Ribbed cuffs and hem",
      "Kangaroo pocket",
      "Embroidered NFR mark",
    ],
    materials: [
      "Composition pending verification",
      "Premium fleece handfeel",
      "Durable embroidery",
    ],
    fit: [
      "Relaxed modern fit",
      "True to size — size up for oversized",
      "Model sizing pending verification",
    ],
    cardImage: {
      src: "/nfr/assets/shop/black-hoodie.png",
      alt: "NFR Essential Hoodie",
    },
    images: [
      {
        src: "/nfr/assets/enhanced/product-temple.png",
        alt: "NFR Essential Hoodie in temple setting",
      },
      {
        src: "/nfr/assets/product/front-thumbnail.png",
        alt: "NFR Essential Hoodie front",
      },
      {
        src: "/nfr/assets/product/back-thumbnail.png",
        alt: "NFR Essential Hoodie back",
      },
      {
        src: "/nfr/assets/shop/black-hoodie.png",
        alt: "NFR Essential Hoodie studio",
      },
      {
        src: "/nfr/original-product-photos/nfrhoodie.webp",
        alt: "NFR Essential Hoodie product photo",
      },
      {
        src: "/nfr/assets/product/hood-logo-thumbnail.png",
        alt: "NFR Essential Hoodie hood detail",
      },
    ],
    glbSrc: "/nfr/models/nfr-essential-hoodie.glb",
    badge: "NEW",
    featured: true,
  },
  {
    id: "essential-sweatpants-black",
    slug: "nfr-essential-sweatpants",
    name: "NFR ESSENTIAL SWEATPANTS",
    eyebrow: "NFR — ESSENTIALS",
    price: 119,
    currency: "USD",
    category: "Sweatpants",
    colors: [
      { id: "black", label: "Black", hex: "#0a0a0a" },
      { id: "heather", label: "Heather Grey", hex: "#6b6b6b" },
    ],
    sizes: ["XS", "S", "M", "L", "XL", "XXL"],
    description:
      "Tapered essential sweatpants designed to pair with the NFR hoodie. Clean lines with everyday comfort.",
    details: [
      "Elastic waistband with drawcord",
      "Side pockets",
      "Tapered leg",
      "Matching fleece family",
    ],
    materials: [
      "Composition pending verification",
      "Soft brushed interior",
    ],
    fit: [
      "Relaxed through hip, tapered at ankle",
      "True to size",
    ],
    cardImage: {
      src: "/nfr/assets/shop/black-sweatpants.png",
      alt: "NFR Essential Sweatpants",
    },
    images: [
      {
        src: "/nfr/assets/shop/black-sweatpants.png",
        alt: "NFR Essential Sweatpants",
      },
      {
        src: "/nfr/original-product-photos/pants1.webp",
        alt: "NFR Essential Sweatpants product photo",
      },
      {
        src: "/nfr/original-product-photos/pants2.webp",
        alt: "NFR Essential Sweatpants alternate",
      },
    ],
    badge: "NEW",
    featured: true,
  },
  {
    id: "kemet-hoodie",
    slug: "nfr-kemet-hoodie",
    name: "NFR KEMET HOODIE",
    eyebrow: "NFR — KEMET",
    price: 139,
    currency: "USD",
    category: "Hoodies",
    colors: [{ id: "black", label: "Black", hex: "#0a0a0a" }],
    sizes: ["S", "M", "L", "XL", "XXL"],
    description:
      "Heritage-forward hoodie from the Kemet essentials line — elevated streetwear with presence.",
    details: ["Premium construction", "Signature NFR detailing"],
    materials: ["Composition pending verification"],
    fit: ["Modern relaxed fit"],
    cardImage: {
      src: "/nfr/assets/shop/wing-hoodie.png",
      alt: "NFR Kemet Hoodie",
    },
    images: [
      {
        src: "/nfr/assets/shop/wing-hoodie.png",
        alt: "NFR Kemet Hoodie",
      },
      {
        src: "/nfr/original-product-photos/nfr.webp",
        alt: "NFR Kemet Hoodie product photo",
      },
    ],
    glbSrc: "/nfr/models/nfr-kemet-hoodie.glb",
    featured: true,
  },
  {
    id: "essential-set",
    slug: "nfr-essential-set",
    name: "NFR ESSENTIAL SET",
    eyebrow: "NFR — ESSENTIALS",
    price: 229,
    currency: "USD",
    category: "Sets",
    colors: [
      { id: "black", label: "Black", hex: "#0a0a0a" },
      { id: "heather", label: "Heather Grey", hex: "#6b6b6b" },
    ],
    sizes: ["S", "M", "L", "XL"],
    description:
      "Hoodie and sweatpants paired as a set. Cohesive silhouette for daily wear.",
    details: ["Includes hoodie + sweatpants", "Matched fabric family"],
    materials: ["Composition pending verification"],
    fit: ["Consistent sizing across set pieces"],
    cardImage: {
      src: "/nfr/assets/shop/black-set.png",
      alt: "NFR Essential Set",
    },
    images: [
      {
        src: "/nfr/assets/shop/black-set.png",
        alt: "NFR Essential Set",
      },
      {
        src: "/nfr/assets/shop/black-hoodie.png",
        alt: "NFR Essential Set hoodie",
      },
      {
        src: "/nfr/assets/shop/black-sweatpants.png",
        alt: "NFR Essential Set pants",
      },
    ],
    badge: "SET",
  },
];

export function formatPrice(amount: number, currency: Product["currency"] = "USD") {
  return new Intl.NumberFormat(currency === "EGP" ? "en-EG" : "en-US", {
    style: "currency",
    currency,
    minimumFractionDigits: 2,
  }).format(amount);
}

export function getProductBySlug(slug: string) {
  return products.find((p) => p.slug === slug);
}

export function getRelatedProducts(slug: string, limit = 4) {
  return products.filter((p) => p.slug !== slug).slice(0, limit);
}

export const categories = [
  "Hoodies",
  "Sweatpants",
  "Sets",
  "T-Shirts",
  "Accessories",
] as const;

export const shopSizes = ["XS", "S", "M", "L", "XL", "XXL"] as const;
export const shopColors = ["Black", "Heather Grey", "Sandstone"] as const;
