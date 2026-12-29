import { BUNDLES } from "@/data/bundles";
import type { Product } from "@/lib/catalog";
import { PRODUCT_THUMBNAILS } from "@/lib/product-thumbnails";

export type OrderCatalogProduct = {
  id: string;
  slug: string;
  name: string;
  skus: string[];
  image: string;
};

export type OrderImageItem = {
  sku?: string | null;
  name?: string | null;
  title?: string | null;
  color?: string | null;
  slug?: string | null;
  product_slug?: string | null;
  product_id?: string | number | null;
  bundle_slug?: string | null;
  product?: { id?: string | number; slug?: string; name?: string } | null;
  components?: OrderImageItem[] | null;
  bundle_items?: OrderImageItem[] | null;
};

export type OrderVisual = {
  src: string;
  fallback: string;
  alt: string;
  cutout: boolean;
};

export type ResolvedOrderImages = {
  visuals: OrderVisual[];
  href: string;
};

const KNOWN: Record<string, { name: string; color: string }> = {
  "nfr-light-gray-sweatpants": { name: "NFR Light Gray Sweatpants", color: "Light Gray" },
  "nfr-midnight-blue-sweatpants": { name: "NFR Midnight Blue Sweatpants", color: "Midnight Blue" },
  "nfr-black-crewneck": { name: "NFR Black Crewneck", color: "Black" },
  "nfr-black-sweatpants": { name: "NFR Black Sweatpants", color: "Black" },
  "nfr-burgundy-double-zip-up-hoodie": { name: "NFR Burgundy Double Zip-Up Hoodie", color: "Burgundy" },
  "nfr-black-double-zip-up-hoodie": { name: "NFR Black Double Zip-Up Hoodie", color: "Black" },
};

function norm(value: unknown): string {
  return typeof value === "string" || typeof value === "number"
    ? String(value)
        .toLowerCase()
        .replace(/grey/g, "gray")
        .replace(/crew[\s_-]*neck/g, "crewneck")
        .replace(/[^a-z0-9\u0600-\u06ff]+/g, "")
    : "";
}

function safeImage(src: string | undefined | null): string {
  if (!src) return "";
  const value = src.trim();
  // Never substitute the catalog's generic black-hoodie placeholder.
  if (!value || value === "/images/p-hoodie-black.webp") return "";
  if (value.startsWith("/") && !value.startsWith("//")) return value;
  if (/^https:\/\//i.test(value)) return value;
  if (/^(?:\/)?storage\//.test(value)) {
    return "https://api.nfrwear.com/" + value.replace(/^\//, "");
  }
  return "";
}

export function toOrderCatalog(products: Product[]): OrderCatalogProduct[] {
  return products.map((p) => ({
    id: String(p.id),
    slug: p.slug,
    name: p.name,
    skus: p.variants.map((v) => v.sku),
    image: safeImage(p.cardImage?.src || p.images[0]?.src),
  }));
}

function productVisual(
  slug: string,
  catalog: OrderCatalogProduct[],
): OrderVisual {
  const live = catalog.find((p) => p.slug === slug);
  const known = KNOWN[slug];
  const thumb = PRODUCT_THUMBNAILS[slug];
  const gallery = known ? `/images/catalog/garment-${slug}-01.webp` : "";
  const src = thumb || live?.image || gallery;
  return {
    src,
    fallback: gallery && gallery !== src ? gallery : "",
    alt: live?.name || known?.name || "",
    cutout: Boolean(thumb),
  };
}

type Match =
  | { kind: "product"; slug: string }
  | { kind: "bundle"; index: number };

function exactMatch(value: unknown, catalog: OrderCatalogProduct[]): Match | null {
  const key = norm(value);
  if (!key) return null;

  const live = catalog.find((p) => norm(p.slug) === key || norm(p.name) === key);
  if (live) return { kind: "product", slug: live.slug };

  for (const [slug, p] of Object.entries(KNOWN)) {
    if (
      key === norm(slug) ||
      key === norm(p.name) ||
      key === norm(p.name.replace(/^NFR /, ""))
    ) {
      return { kind: "product", slug };
    }
  }

  const index = BUNDLES.findIndex((b) =>
    [b.slug, b.name, b.shortName, `bundle-${b.slug}`, `nfr-${b.slug}`].some(
      (alias) => norm(alias) === key,
    ),
  );
  return index >= 0 ? { kind: "bundle", index } : null;
}

function skuMatch(sku: string | null | undefined, catalog: OrderCatalogProduct[]): Match | null {
  if (!sku) return null;
  const live = catalog.find((p) =>
    p.skus.some((s) => s.toUpperCase() === sku.trim().toUpperCase()),
  );
  if (live) return { kind: "product", slug: live.slug };

  const direct = exactMatch(sku, catalog);
  if (direct) return direct;

  // Variant SKUs: NFR-<PRODUCT>-<COLOR>-<SIZE>. Match the product segment only.
  const parts = sku.trim().toUpperCase().split("-");
  if (parts[0] === "NFR" && parts.length >= 2) {
    const segment = norm(parts[1]);
    for (const slug of Object.keys(KNOWN)) {
      if (norm(slug.replace(/^nfr-/, "")) === segment) {
        return { kind: "product", slug };
      }
    }
  }
  return null;
}

/** Recognize legacy titles only when both the garment and its color are unambiguous. */
function descriptiveMatch(
  title: string | null | undefined,
  color?: string | null,
): Match | null {
  const text = norm(title);
  if (!text) return null;

  const crew = /crewneck|سويتشرت|سويتشيرت/.test(text);
  const hoodie = /hoodie|هودي/.test(text);
  const pants = /sweatpants|pants|بنطلون|بنطال/.test(text);
  const isBundle = /bundle|set|طقم|باقة/.test(text);

  if (isBundle || ((crew || hoodie) && pants)) {
    if (crew && !hoodie) return { kind: "bundle", index: 0 };
    if (hoodie && !crew) return { kind: "bundle", index: 1 };
    return null;
  }

  const detectColors = (s: string) => {
    const colors: string[] = [];
    if (/lightgray|رمادي/.test(s)) colors.push("Light Gray");
    if (/midnightblue|navy|أزرق|ازرق/.test(s)) colors.push("Midnight Blue");
    if (/burgundy|عنابي|نبيتي/.test(s)) colors.push("Burgundy");
    if (/black|أسود|اسود/.test(s)) colors.push("Black");
    return colors;
  };
  let colors = detectColors(text);
  if (!colors.length) colors = detectColors(norm(color));
  if (colors.length !== 1) return null;

  const garment = crew ? "crewneck" : hoodie ? "hoodie" : pants ? "sweatpants" : "";
  if (!garment) return null;
  const matches = Object.entries(KNOWN).filter(
    ([slug, p]) => slug.endsWith(garment) && p.color === colors[0],
  );
  return matches.length === 1 ? { kind: "product", slug: matches[0][0] } : null;
}

export function resolveOrderImages(
  item: OrderImageItem,
  catalog: OrderCatalogProduct[] = [],
  depth = 0,
): ResolvedOrderImages {
  const components =
    Array.isArray(item.components) && item.components.length
      ? item.components
      : Array.isArray(item.bundle_items) && item.bundle_items.length
        ? item.bundle_items
        : null;

  let match: Match | null =
    exactMatch(item.bundle_slug, catalog) ||
    exactMatch(item.product_slug, catalog) ||
    exactMatch(item.slug, catalog) ||
    exactMatch(item.product?.slug, catalog) ||
    skuMatch(item.sku, catalog);

  if (!match && item.product_id != null) {
    const live = catalog.find((p) => p.id === String(item.product_id));
    if (live) match = { kind: "product", slug: live.slug };
  }

  const title = item.name || item.title || item.product?.name;
  match =
    match ||
    exactMatch(title, catalog) ||
    descriptiveMatch(title, item.color);

  if (match?.kind === "product") {
    const visual = productVisual(match.slug, catalog);
    return {
      visuals: visual.src ? [visual] : [],
      href: `/product/${encodeURIComponent(match.slug)}`,
    };
  }

  if (components && depth < 2) {
    const visuals = components.flatMap(
      (component) => resolveOrderImages(component, catalog, depth + 1).visuals,
    );
    if (visuals.length) {
      return {
        visuals,
        href:
          match?.kind === "bundle"
            ? `/bundles/${BUNDLES[match.index].slug}`
            : "/shop",
      };
    }
  }

  if (match?.kind === "bundle") {
    const bundle = BUNDLES[match.index];
    // If the bundle itself specifies a color, use that color for a matching piece.
    const color = norm(item.color);
    const choose = (piece: typeof bundle.top) => {
      if (!color) return piece.defaultSlug;
      return (
        piece.productSlugs.find((slug) => norm(KNOWN[slug]?.color) === color) ??
        piece.defaultSlug
      );
    };
    return {
      visuals: [choose(bundle.top), choose(bundle.bottom)].map((slug) =>
        productVisual(slug, catalog),
      ),
      href: `/bundles/${bundle.slug}`,
    };
  }

  // Unknown products get a neutral placeholder rather than another garment.
  return { visuals: [], href: "/shop" };
}
