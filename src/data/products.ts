import type { Product } from "@/lib/catalog";

/**
 * No bundled demo catalog: the storefront only ever shows the real NFR
 * collection served by the backend API. Kept as an empty list so the
 * UI-only/admin fallbacks and slug checks never surface old test products.
 */
export const staticProducts: Product[] = [];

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
      if (col === "shadow-combat") return true;
      return p.slug.includes(col) || p.eyebrow.toLowerCase().includes(col);
    });
  }
  return list;
}
