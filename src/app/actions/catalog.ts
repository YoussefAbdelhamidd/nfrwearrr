"use server";

import { getProducts } from "@/lib/catalog-data";
import { toCartRecommendationProducts, type CartRecommendationProduct } from "@/lib/cart-recommendations";

export async function searchCatalog(query: string) {
  const q = query.trim();
  if (!q) return [];
  return getProducts({ q });
}

/** Live catalog for the cart drawer recommendations ("Pairs well with"). */
export async function getCartRecommendationCatalog(): Promise<CartRecommendationProduct[]> {
  const products = await getProducts().catch(() => []);
  return toCartRecommendationProducts(products);
}
