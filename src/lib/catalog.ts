import { withoutOversized } from "@/lib/fit-wording";
export type ProductColor = {
  id: string;
  label: string;
  hex: string;
};

export type CatalogVariant = {
  id: number;
  sku: string;
  colorName: string;
  colorHex: string;
  sizeName: string;
  price: number;
  currency: string;
  inStock: boolean;
};

export type Product = {
  id: string;
  slug: string;
  name: string;
  eyebrow: string;
  price: number;
  currency: string;
  category: string;
  categorySlug: string;
  colors: ProductColor[];
  sizes: string[];
  description: string;
  details: string[];
  materials: string[];
  fit: string[];
  images: { src: string; alt: string }[];
  cardImage?: { src: string; alt: string };
  glbSrc?: string;
  badge?: "NEW" | "SET";
  featured?: boolean;
  variants: CatalogVariant[];
};

export type CollectionSummary = {
  slug: string;
  name: string;
  description: string;
};

export type JournalArticle = {
  slug: string;
  title: string;
  summary: string;
  category: string;
  dateLabel: string;
  image: { src: string; alt: string };
  body: string;
  featured?: boolean;
  span?: "large" | "wide" | "standard";
};

const FALLBACK_PRODUCT_IMAGE = {
  src: "/images/p-hoodie-black.webp",
  alt: "NFR product",
};

const FALLBACK_JOURNAL_IMAGE = {
  src: "/images/model-2.webp",
  alt: "NFR journal",
};

/**
 * Old artwork paths (removed from /public) that a backend may still point at
 * are swapped for the monochrome set so no legacy art can reach the page.
 */
const LEGACY_PREFIXES = ["/nfr/assets/", "/brand/pack/"];

export function neonImageSrc(src: string) {
  if (!src) return FALLBACK_PRODUCT_IMAGE.src;
  if (LEGACY_PREFIXES.some((prefix) => src.startsWith(prefix))) {
    return /journal|article|lookbook|editorial|portrait/i.test(src)
      ? FALLBACK_JOURNAL_IMAGE.src
      : FALLBACK_PRODUCT_IMAGE.src;
  }
  const localMatch = src.match(/^https?:\/\/(?:www\.)?nfrwear\.com(\/images\/.+)$/i);
  if (localMatch) return localMatch[1];
  return src;
}

function asRecord(value: unknown): Record<string, unknown> | null {
  return value && typeof value === "object" && !Array.isArray(value)
    ? (value as Record<string, unknown>)
    : null;
}

function asString(value: unknown) {
  return typeof value === "string" ? value : value == null ? "" : String(value);
}

export function money(value: unknown): number | null {
  if (typeof value === "number") return Number.isFinite(value) ? value : null;
  if (typeof value !== "string" || !value.trim()) return null;
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : null;
}

export function variantUnitPrice(regular: unknown, sale: unknown) {
  const salePrice = money(sale);
  if (salePrice != null && salePrice > 0) return salePrice;
  return money(regular) ?? 0;
}

function splitLines(value: unknown) {
  return asString(value)
    .split(/\r?\n|•/)
    .map((line) => line.trim())
    .filter(Boolean);
}

export function mapVariant(raw: unknown): CatalogVariant | null {
  const record = asRecord(raw);
  if (!record || record.id == null) return null;
  const color = asRecord(record.color);
  const size = asRecord(record.size);
  const id = Number(record.id);
  if (!Number.isFinite(id)) return null;
  return {
    id,
    sku: asString(record.sku),
    colorName: asString(color?.name || color?.code),
    colorHex: asString(color?.hex) || "#0a0a0a",
    sizeName: asString(size?.name || size?.code),
    price: variantUnitPrice(record.regular_price, record.sale_price),
    currency: asString(record.currency) || "EGP",
    inStock: Boolean(record.in_stock),
  };
}


const GALLERY_VIEWS = ["front view", "angled view", "back view", "close-up detail"];

/** Garment-only galleries (front, three-quarter, back, close-up). Replace API photos on product pages. */
const AI_MODEL_GALLERIES: Record<string, string[]> = {
  "nfr-black-crewneck": [
    "/images/catalog/garment-nfr-black-crewneck-01.webp",
    "/images/catalog/garment-nfr-black-crewneck-02.webp",
    "/images/catalog/garment-nfr-black-crewneck-03.webp",
    "/images/catalog/garment-nfr-black-crewneck-04.webp",
  ],
  "nfr-black-sweatpants": [
    "/images/catalog/garment-nfr-black-sweatpants-01.webp",
    "/images/catalog/garment-nfr-black-sweatpants-02.webp",
    "/images/catalog/garment-nfr-black-sweatpants-03.webp",
    "/images/catalog/garment-nfr-black-sweatpants-04.webp",
  ],
  "nfr-light-gray-sweatpants": [
    "/images/catalog/garment-nfr-light-gray-sweatpants-01.webp",
    "/images/catalog/garment-nfr-light-gray-sweatpants-02.webp",
    "/images/catalog/garment-nfr-light-gray-sweatpants-03.webp",
    "/images/catalog/garment-nfr-light-gray-sweatpants-04.webp",
  ],
  "nfr-midnight-blue-sweatpants": [
    "/images/catalog/garment-nfr-midnight-blue-sweatpants-01.webp",
    "/images/catalog/garment-nfr-midnight-blue-sweatpants-02.webp",
    "/images/catalog/garment-nfr-midnight-blue-sweatpants-03.webp",
    "/images/catalog/garment-nfr-midnight-blue-sweatpants-04.webp",
  ],
  "nfr-black-double-zip-up-hoodie": [
    "/images/catalog/garment-nfr-black-double-zip-up-hoodie-01.webp",
    "/images/catalog/garment-nfr-black-double-zip-up-hoodie-02.webp",
    "/images/catalog/garment-nfr-black-double-zip-up-hoodie-03.webp",
    "/images/catalog/garment-nfr-black-double-zip-up-hoodie-04.webp",
  ],
  "nfr-burgundy-double-zip-up-hoodie": [
    "/images/catalog/garment-nfr-burgundy-double-zip-up-hoodie-01.webp",
    "/images/catalog/garment-nfr-burgundy-double-zip-up-hoodie-02.webp",
    "/images/catalog/garment-nfr-burgundy-double-zip-up-hoodie-03.webp",
    "/images/catalog/garment-nfr-burgundy-double-zip-up-hoodie-04.webp",
  ],
};

export function mapProduct(raw: unknown): Product | null {
  const record = asRecord(raw);
  if (!record || !asString(record.slug)) return null;

  const variants = (Array.isArray(record.variants) ? record.variants : [])
    .map(mapVariant)
    .filter((variant): variant is CatalogVariant => variant != null);

  const priced = variants.filter((variant) => variant.price > 0);
  const pricePool = priced.length > 0 ? priced : variants;
  const price = pricePool.length
    ? Math.min(...pricePool.map((variant) => variant.price))
    : money(record.price) ?? 0;
  const currency = variants[0]?.currency || asString(record.currency) || "EGP";

  const colors: ProductColor[] = [];
  for (const variant of variants) {
    if (!variant.colorName) continue;
    if (colors.some((color) => color.label === variant.colorName)) continue;
    colors.push({
      id: variant.colorName.toLowerCase().replace(/\s+/g, "-"),
      label: variant.colorName,
      hex: variant.colorHex,
    });
  }

  const sizes: string[] = [];
  for (const variant of variants) {
    if (variant.sizeName && !sizes.includes(variant.sizeName)) sizes.push(variant.sizeName);
  }

  const media = Array.isArray(record.media) ? record.media : [];
  const images = media
    .map((item) => {
      const mediaRecord = asRecord(item);
      const src = asString(mediaRecord?.url);
      if (!src) return null;
      return {
        src: neonImageSrc(src),
        alt: asString(mediaRecord?.alt) || asString(record.name),
      };
    })
    .filter((image): image is { src: string; alt: string } => image != null);

  if (images.length === 0 && asString(record.image_url)) {
    images.push({
      src: neonImageSrc(asString(record.image_url)),
      alt: asString(record.name),
    });
  }
  if (images.length === 0) {
    images.push({
      ...FALLBACK_PRODUCT_IMAGE,
      alt: asString(record.name) || FALLBACK_PRODUCT_IMAGE.alt,
    });
  }

  const aiGallery = AI_MODEL_GALLERIES[asString(record.slug)];
  if (aiGallery) {
    images.length = 0;
    aiGallery.forEach((src, i) => {
      const view = GALLERY_VIEWS[i];
      const name = asString(record.name);
      images.push({ src, alt: view ? `${name}, ${view}` : name });
    });
  }

  const category = asRecord(record.category);
  const categoryName = asString(category?.name || record.category);
  const categorySlug = asString(category?.slug);
  const description = withoutOversized(asString(record.description));
  const details = splitLines(record.care_instructions ?? record.details);

  let badge: Product["badge"];
  if (record.is_new === true) badge = "NEW";
  else if (/set/i.test(categoryName) || /set/i.test(categorySlug)) badge = "SET";

  return {
    id: asString(record.id || record.slug),
    slug: asString(record.slug),
    name: asString(record.name),
    eyebrow: asString(record.eyebrow) || "NFR",
    price,
    currency,
    category: categoryName,
    categorySlug,
    colors,
    sizes,
    description,
    details,
    materials: [],
    fit: [],
    images,
    cardImage: images[0],
    glbSrc: asString(record.glb_url) || undefined,
    badge,
    featured: record.is_featured === true,
    variants,
  };
}

export function mapProducts(raw: unknown) {
  const list = Array.isArray(raw) ? raw : [];
  return list.map(mapProduct).filter((product): product is Product => product != null);
}

export function findVariant(product: Product, colorLabel: string, sizeName: string) {
  return (
    product.variants.find(
      (variant) =>
        variant.colorName.toLowerCase() === colorLabel.toLowerCase() &&
        variant.sizeName.toLowerCase() === sizeName.toLowerCase(),
    ) ?? null
  );
}

/** "EGP 2,450" — prefix, NBSP, comma thousands; decimals only when needed. */
export function formatPrice(amount: number, currency = "EGP") {
  const code = currency || "EGP";
  const hasFraction = Math.abs(amount % 1) > 1e-9;
  try {
    const formatted = new Intl.NumberFormat("en-US", {
      minimumFractionDigits: hasFraction ? 2 : 0,
      maximumFractionDigits: hasFraction ? 2 : 0,
    }).format(amount);
    return `${code}\u00A0${formatted}`;
  } catch {
    return `${code}\u00A0${amount.toFixed(hasFraction ? 2 : 0)}`;
  }
}

export type RemoteCartLine = {
  id: number;
  variant_id: number;
  quantity: number;
};

export type LocalCartLine = {
  variantId: number;
  quantity: number;
};

export type CartReconcilePlan = {
  create: { variantId: number; quantity: number }[];
  update: { id: number; quantity: number }[];
  remove: number[];
};

export function planCartReconcile(local: LocalCartLine[], remote: RemoteCartLine[]): CartReconcilePlan {
  const merged = new Map<number, number>();
  for (const line of local) {
    if (!Number.isFinite(line.variantId) || line.quantity <= 0) continue;
    merged.set(line.variantId, (merged.get(line.variantId) ?? 0) + line.quantity);
  }

  const remoteByVariant = new Map(remote.map((line) => [line.variant_id, line]));
  const create: CartReconcilePlan["create"] = [];
  const update: CartReconcilePlan["update"] = [];

  for (const [variantId, quantity] of merged) {
    const existing = remoteByVariant.get(variantId);
    if (!existing) create.push({ variantId, quantity });
    else if (existing.quantity !== quantity) update.push({ id: existing.id, quantity });
  }

  const remove = remote
    .filter((line) => !merged.has(line.variant_id))
    .map((line) => line.id);

  return { create, update, remove };
}

export function mapCollection(raw: unknown): CollectionSummary | null {
  const record = asRecord(raw);
  if (!record || !asString(record.slug)) return null;
  return {
    slug: asString(record.slug),
    name: asString(record.name) || asString(record.slug),
    description: asString(record.description),
  };
}

export function mapArticle(raw: unknown, index = 0): JournalArticle | null {
  const record = asRecord(raw);
  if (!record || !asString(record.slug)) return null;
  const categoryRecord = asRecord(record.category);
  const category =
    asString(categoryRecord?.name || record.category_name || record.category) || "Journal";
  const cover = asRecord(record.cover);
  const imageSrc = asString(record.cover_url || record.image_url || cover?.url);
  const published = asString(record.published_at);
  const dateLabel = published
    ? new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", year: "numeric" }).format(
        new Date(published),
      )
    : category;

  return {
    slug: asString(record.slug),
    title: asString(record.title),
    summary: asString(record.excerpt || record.summary),
    category,
    dateLabel: dateLabel === "Invalid Date" ? category : dateLabel,
    image: imageSrc
      ? { src: neonImageSrc(imageSrc), alt: asString(record.title) }
      : { ...FALLBACK_JOURNAL_IMAGE, alt: asString(record.title) || FALLBACK_JOURNAL_IMAGE.alt },
    body: asString(record.body_markdown || record.body || record.excerpt),
    featured: index === 0 || record.featured === true,
    span: index === 0 ? "large" : undefined,
  };
}
