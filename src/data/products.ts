import type { Product } from "@/lib/catalog";

const sizes = ["XS", "S", "M", "L", "XL", "XXL"] as const;

function variantsFor(
  baseId: number,
  price: number,
  colorName: string,
  colorHex: string,
  soldOutSizes: string[] = [],
) {
  return sizes.map((size, i) => ({
    id: baseId * 10 + i + 1,
    sku: `NFR-${baseId}-${size}`,
    colorName,
    colorHex,
    sizeName: size,
    price,
    currency: "EGP",
    inStock: !soldOutSizes.includes(size),
  }));
}

export const staticProducts: Product[] = [
  {
    id: "1",
    slug: "core-hoodie-black",
    name: "Core Hoodie — Black",
    eyebrow: "Core",
    price: 2450,
    currency: "EGP",
    category: "Hoodies",
    categorySlug: "hoodies",
    colors: [{ id: "black", label: "Black", hex: "#0a0a0a" }],
    sizes: [...sizes],
    description:
      "Heavyweight oversized hoodie cut for presence. Brushed interior, dropped shoulders, Eye of Horus mark at the chest.",
    details: ["Machine wash cold", "Do not bleach", "Hang dry"],
    materials: ["80% cotton", "20% polyester", "480 GSM fleece"],
    fit: ["Oversized", "Size down for regular"],
    images: [
      { src: "/nfr/assets/pack/product-card-1.jpg", alt: "Core Hoodie — Black" },
      { src: "/nfr/assets/pack/product-hero.jpg", alt: "Core Hoodie detail" },
      { src: "/nfr/assets/pack/wish-1.jpg", alt: "Core Hoodie lifestyle" },
    ],
    cardImage: { src: "/nfr/assets/pack/product-card-1.jpg", alt: "Core Hoodie — Black" },
    badge: "NEW",
    featured: true,
    variants: variantsFor(1, 2450, "Black", "#0a0a0a"),
  },
  {
    id: "2",
    slug: "core-hoodie-grey",
    name: "Core Hoodie — Grey",
    eyebrow: "Core",
    price: 2450,
    currency: "EGP",
    category: "Hoodies",
    categorySlug: "hoodies",
    colors: [{ id: "grey", label: "Grey", hex: "#6b6b6b" }],
    sizes: [...sizes],
    description: "Same Core cut in heather grey. Built for the grind.",
    details: ["Machine wash cold", "Do not bleach", "Hang dry"],
    materials: ["80% cotton", "20% polyester", "480 GSM fleece"],
    fit: ["Oversized", "Size down for regular"],
    images: [
      { src: "/nfr/assets/pack/product-card-2.jpg", alt: "Core Hoodie — Grey" },
      { src: "/nfr/assets/pack/wish-2.jpg", alt: "Core Hoodie Grey detail" },
    ],
    cardImage: { src: "/nfr/assets/pack/product-card-2.jpg", alt: "Core Hoodie — Grey" },
    featured: true,
    variants: variantsFor(2, 2450, "Grey", "#6b6b6b", ["XXL"]),
  },
  {
    id: "3",
    slug: "core-sweatpants-black",
    name: "Core Sweatpants — Black",
    eyebrow: "Core",
    price: 2150,
    currency: "EGP",
    category: "Sweatpants",
    categorySlug: "sweatpants",
    colors: [{ id: "black", label: "Black", hex: "#0a0a0a" }],
    sizes: [...sizes],
    description: "Tapered heavyweight sweatpants. Elastic waist, zip pockets, reinforced seams.",
    details: ["Machine wash cold", "Do not tumble dry"],
    materials: ["80% cotton", "20% polyester", "420 GSM"],
    fit: ["Relaxed through thigh", "Tapered leg"],
    images: [
      { src: "/nfr/assets/pack/product-card-3.jpg", alt: "Core Sweatpants — Black" },
    ],
    cardImage: { src: "/nfr/assets/pack/product-card-3.jpg", alt: "Core Sweatpants — Black" },
    featured: true,
    variants: variantsFor(3, 2150, "Black", "#0a0a0a"),
  },
  {
    id: "4",
    slug: "core-sweatpants-grey",
    name: "Core Sweatpants — Grey",
    eyebrow: "Core",
    price: 2150,
    currency: "EGP",
    category: "Sweatpants",
    categorySlug: "sweatpants",
    colors: [{ id: "grey", label: "Grey", hex: "#6b6b6b" }],
    sizes: [...sizes],
    description: "Core sweatpants in heather grey. Pair with the Core Hoodie.",
    details: ["Machine wash cold", "Do not tumble dry"],
    materials: ["80% cotton", "20% polyester", "420 GSM"],
    fit: ["Relaxed through thigh", "Tapered leg"],
    images: [
      { src: "/nfr/assets/pack/product-card-4.jpg", alt: "Core Sweatpants — Grey" },
    ],
    cardImage: { src: "/nfr/assets/pack/product-card-4.jpg", alt: "Core Sweatpants — Grey" },
    featured: true,
    variants: variantsFor(4, 2150, "Grey", "#6b6b6b"),
  },
  {
    id: "5",
    slug: "shadow-combat-hoodie",
    name: "Shadow Combat Hoodie",
    eyebrow: "Shadow Combat",
    price: 2650,
    currency: "EGP",
    category: "Hoodies",
    categorySlug: "hoodies",
    colors: [{ id: "black", label: "Black", hex: "#050505" }],
    sizes: [...sizes],
    description: "Night-training cut. Extended sleeves, denser fleece, combat mark.",
    details: ["Machine wash cold", "Hang dry"],
    materials: ["480 GSM fleece", "Double-needle seams"],
    fit: ["Oversized", "Longer sleeve"],
    images: [
      { src: "/nfr/assets/pack/home-hero.jpg", alt: "Shadow Combat Hoodie" },
      { src: "/nfr/assets/pack/product-hero.jpg", alt: "Shadow Combat detail" },
    ],
    cardImage: { src: "/nfr/assets/pack/home-hero.jpg", alt: "Shadow Combat Hoodie" },
    badge: "NEW",
    featured: true,
    variants: variantsFor(5, 2650, "Black", "#050505"),
  },
  {
    id: "6",
    slug: "horus-tee-black",
    name: "Horus Tee — Black",
    eyebrow: "Horus",
    price: 1150,
    currency: "EGP",
    category: "Tees",
    categorySlug: "tees",
    colors: [{ id: "black", label: "Black", hex: "#0a0a0a" }],
    sizes: [...sizes],
    description: "Heavyweight tee with Eye of Horus mark. Boxy crop length.",
    details: ["Machine wash cold"],
    materials: ["100% cotton", "240 GSM"],
    fit: ["Boxy", "Cropped"],
    images: [
      { src: "/nfr/assets/pack/wish-3.jpg", alt: "Horus Tee — Black" },
    ],
    cardImage: { src: "/nfr/assets/pack/wish-3.jpg", alt: "Horus Tee — Black" },
    variants: variantsFor(6, 1150, "Black", "#0a0a0a", ["XS", "S"]),
  },
  {
    id: "7",
    slug: "core-set-black",
    name: "Core Set — Black",
    eyebrow: "Core",
    price: 4200,
    currency: "EGP",
    category: "Sets",
    categorySlug: "sets",
    colors: [{ id: "black", label: "Black", hex: "#0a0a0a" }],
    sizes: [...sizes],
    description: "Hoodie + sweatpants as one drop. Save vs buying separate.",
    details: ["Ships as a set", "Same size for both pieces"],
    materials: ["480 GSM hoodie", "420 GSM pants"],
    fit: ["Oversized"],
    images: [
      { src: "/nfr/assets/pack/product-card-1.jpg", alt: "Core Set hoodie" },
      { src: "/nfr/assets/pack/product-card-3.jpg", alt: "Core Set pants" },
    ],
    cardImage: { src: "/nfr/assets/pack/product-card-1.jpg", alt: "Core Set — Black" },
    badge: "SET",
    featured: true,
    variants: variantsFor(7, 4200, "Black", "#0a0a0a"),
  },
  {
    id: "8",
    slug: "discipline-hoodie",
    name: "Discipline Hoodie",
    eyebrow: "Shadow Combat",
    price: 2550,
    currency: "EGP",
    category: "Hoodies",
    categorySlug: "hoodies",
    colors: [{ id: "black", label: "Black", hex: "#111" }],
    sizes: [...sizes],
    description: "Sold-out demo piece for UI states. Restock alerts available.",
    details: ["Placeholder"],
    materials: ["480 GSM"],
    fit: ["Oversized"],
    images: [
      { src: "/nfr/assets/pack/wish-2.jpg", alt: "Discipline Hoodie" },
    ],
    cardImage: { src: "/nfr/assets/pack/wish-2.jpg", alt: "Discipline Hoodie" },
    variants: variantsFor(8, 2550, "Black", "#111", [...sizes]),
  },
];

export function filterStaticProducts(query: {
  q?: string;
  collection?: string;
  category?: string;
} = {}): Product[] {
  let list = [...staticProducts];
  const q = query.q?.trim().toLowerCase();
  if (q) {
    list = list.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q) ||
        p.eyebrow.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q),
    );
  }
  if (query.category) {
    const cat = query.category.toLowerCase();
    list = list.filter(
      (p) => p.categorySlug === cat || p.category.toLowerCase() === cat,
    );
  }
  if (query.collection) {
    const col = query.collection.toLowerCase();
    list = list.filter((p) => {
      if (col === "core") return p.eyebrow.toLowerCase() === "core";
      if (col === "shadow-combat") return p.eyebrow.toLowerCase() === "shadow combat";
      if (col === "horus") return p.eyebrow.toLowerCase() === "horus";
      return p.slug.includes(col) || p.eyebrow.toLowerCase().includes(col);
    });
  }
  return list;
}
