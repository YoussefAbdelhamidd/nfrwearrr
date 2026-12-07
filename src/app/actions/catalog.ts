"use server";

import { getProducts } from "@/lib/catalog-data";

export async function searchCatalog(query: string) {
  const q = query.trim();
  if (!q) return [];
  return getProducts({ q });
}
