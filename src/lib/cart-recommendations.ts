import type { Product } from "@/lib/catalog";
import { getProductCardVisual } from "@/lib/product-thumbnails";

/** Slim, serialisable catalog entry used by the cart's "Pairs well with" recommendations. */
export type CartRecommendationProduct = {
  id: string;
  slug: string;
  name: string;
  price: number;
  currency: string;
  image: string;
  kind: "top" | "bottom" | "other";
  inStock: boolean;
};

type CartLineLike = { slug?: string; productId?: string; name?: string };

function kindOf(product: { slug: string; name: string; categorySlug?: string; category?: string }): CartRecommendationProduct["kind"] {
  const text = `${product.slug} ${product.name} ${product.categorySlug ?? ""} ${product.category ?? ""}`.toLowerCase();
  if (/sweatpant|pant|bottom|trouser|jogger/.test(text)) return "bottom";
  if (/hoodie|crewneck|crew|sweatshirt|top|tee|shirt|jacket/.test(text)) return "top";
  return "other";
}

/** Only real catalog products: must have a slug, a name and a real price. */
export function toCartRecommendationProducts(products: Product[]): CartRecommendationProduct[] {
  return products
    .filter((p) => p.slug && p.name && p.price > 0)
    .map((p) => {
      const visual = getProductCardVisual(p);
      return {
        id: String(p.id),
        slug: p.slug,
        name: p.name,
        price: p.price,
        currency: p.currency || "EGP",
        image: visual?.src ?? p.images[0]?.src ?? "",
        kind: kindOf(p),
        inStock: p.variants.length === 0 ? true : p.variants.some((v) => v.inStock),
      };
    });
}

/**
 * Smart pairing for the bag:
 * - bottoms in the bag (and no top) → suggest tops (crewneck / hoodies) first
 * - tops in the bag (and no bottom) → suggest bottoms (sweatpants) first
 * - mixed bag → whatever is left
 * Products already in the bag are never suggested; in-stock products come first.
 */
export function pickCartRecommendations(
  catalog: CartRecommendationProduct[],
  cartItems: CartLineLike[],
  limit = 3,
): CartRecommendationProduct[] {
  const inCartSlugs = new Set(cartItems.map((i) => i.slug).filter(Boolean));
  const inCartIds = new Set(cartItems.map((i) => i.productId).filter(Boolean));
  const candidates = catalog.filter((p) => !inCartSlugs.has(p.slug) && !inCartIds.has(p.id));

  const cartKinds = new Set(
    cartItems.map((item) => {
      const match = catalog.find((p) => p.slug === item.slug || p.id === item.productId);
      return match ? match.kind : kindOf({ slug: item.slug ?? "", name: item.name ?? "" });
    }),
  );
  const hasTop = cartKinds.has("top");
  const hasBottom = cartKinds.has("bottom");

  let preferred: CartRecommendationProduct["kind"] | null = null;
  if (hasBottom && !hasTop) preferred = "top";
  else if (hasTop && !hasBottom) preferred = "bottom";

  const score = (p: CartRecommendationProduct) =>
    (preferred && p.kind === preferred ? 0 : 2) + (p.inStock ? 0 : 1);

  return [...candidates]
    .map((p, index) => ({ p, index }))
    .sort((a, b) => score(a.p) - score(b.p) || a.index - b.index)
    .slice(0, limit)
    .map(({ p }) => p);
}
