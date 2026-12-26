import type { Product } from "@/lib/catalog";

export type ShopCategoryLink = { slug: string; label: string; href: string };

/** Preferred display order; any other stocked category follows alphabetically. */
const ORDER = ["hoodies", "sweatpants", "crewnecks"];

function titleCase(value: string) {
  return value
    .split(/[\s-]+/)
    .filter(Boolean)
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(" ");
}

/**
 * Categories that actually contain at least one product in the live catalog.
 * Empty categories (e.g. Tees, Accessories) never appear; a category shows up
 * automatically as soon as a product is added to it.
 */
export function categoriesWithProducts(products: Product[]): ShopCategoryLink[] {
  const map = new Map<string, string>();
  for (const p of products) {
    const name = (p.category || "").trim();
    const slug = (p.categorySlug || name).trim().toLowerCase().replace(/\s+/g, "-");
    if (!slug || map.has(slug)) continue;
    map.set(slug, name || titleCase(slug));
  }
  return [...map.entries()]
    .map(([slug, label]) => ({
      slug,
      label,
      href: `/shop?category=${encodeURIComponent(slug)}`,
    }))
    .sort((a, b) => {
      const ia = ORDER.indexOf(a.slug);
      const ib = ORDER.indexOf(b.slug);
      if (ia !== -1 || ib !== -1) {
        return (ia === -1 ? ORDER.length : ia) - (ib === -1 ? ORDER.length : ib);
      }
      return a.label.localeCompare(b.label);
    });
}
