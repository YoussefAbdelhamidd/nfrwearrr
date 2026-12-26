import { cacheLife, cacheTag } from "next/cache";
import { ApiError, apiRequest, catalogBase } from "@/lib/api";
import { fallbackCollections } from "@/data/collections";
import { staticArticles } from "@/data/journal";
import { filterStaticProducts, staticProducts } from "@/data/products";
import {
  mapArticle,
  mapCollection,
  mapProduct,
  mapProducts,
  type CollectionSummary,
  type JournalArticle,
  type Product,
} from "@/lib/catalog";
import { UI_ONLY } from "@/lib/ui-mode";

export type CatalogQuery = {
  q?: string;
  collection?: string;
  category?: string;
};

type ListResponse = {
  data?: unknown;
  meta?: { page?: number; per_page?: number; total?: number };
};

function listOf(body: ListResponse | unknown[]) {
  if (Array.isArray(body)) return body;
  return Array.isArray(body.data) ? body.data : [];
}

async function fetchProductPages(query: CatalogQuery = {}) {
  const all: unknown[] = [];
  let page = 1;
  let total = Number.POSITIVE_INFINITY;

  while (all.length < total && page <= 20) {
    const params = new URLSearchParams({ page: String(page) });
    if (query.q) params.set("q", query.q);
    if (query.collection) params.set("collection", query.collection);
    if (query.category) params.set("category", query.category);
    const { data } = await apiRequest<ListResponse>(
      catalogBase(),
      `/products?${params.toString()}`,
    );
    const batch = listOf(data);
    all.push(...batch);
    const metaTotal = data.meta?.total;
    total = typeof metaTotal === "number" ? metaTotal : batch.length;
    if (batch.length === 0 || !data.meta || all.length >= total) break;
    page += 1;
  }

  return mapProducts(all);
}

async function cachedProducts(query: CatalogQuery) {
  "use cache";
  cacheLife("minutes");
  cacheTag("products");
  return fetchProductPages(query);
}

async function cachedProduct(slug: string) {
  "use cache";
  cacheLife("minutes");
  cacheTag("products");
  try {
    const { data } = await apiRequest<{ data?: unknown }>(
      catalogBase(),
      `/products/${encodeURIComponent(slug)}`,
    );
    return mapProduct(data.data ?? data);
  } catch (error) {
    if (error instanceof ApiError && error.status === 404) return null;
    throw error;
  }
}

async function cachedCollections() {
  "use cache";
  cacheLife("minutes");
  cacheTag("collections");
  const { data } = await apiRequest<ListResponse>(catalogBase(), "/collections");
  const collections = listOf(data)
    .map(mapCollection)
    .filter((collection): collection is CollectionSummary => collection != null);
  // The site carries only our real collection, Shadow Combat.
  const shadow = collections.filter((c) => c.slug === "shadow-combat");
  return shadow.length > 0
    ? shadow
    : fallbackCollections.map((c) => ({
        slug: c.slug,
        name: c.name,
        description: c.description,
      }));
}

async function cachedCollectionProducts(slug: string) {
  "use cache";
  cacheLife("minutes");
  cacheTag("collections");
  const { data } = await apiRequest<{ data?: unknown }>(
    catalogBase(),
    `/collections/${encodeURIComponent(slug)}`,
  );
  const record =
    data.data && typeof data.data === "object"
      ? (data.data as { products?: unknown })
      : null;
  const products = Array.isArray(record?.products) ? record.products : [];
  return mapProducts(products);
}

async function cachedArticles() {
  "use cache";
  cacheLife("minutes");
  cacheTag("journal");
  const { data } = await apiRequest<ListResponse>(catalogBase(), "/journal");
  return listOf(data)
    .map((item, index) => mapArticle(item, index))
    .filter((article): article is JournalArticle => article != null);
}

async function cachedArticle(slug: string) {
  "use cache";
  cacheLife("minutes");
  cacheTag("journal");
  try {
    const { data } = await apiRequest<{ data?: unknown }>(
      catalogBase(),
      `/journal/${encodeURIComponent(slug)}`,
    );
    return mapArticle(data.data ?? data, 0);
  } catch (error) {
    if (error instanceof ApiError && error.status === 404) return null;
    throw error;
  }
}

export async function getProducts(query: CatalogQuery = {}): Promise<Product[]> {
  if (UI_ONLY) return filterStaticProducts(query);
  try {
    return await cachedProducts(query);
  } catch {
    return filterStaticProducts(query);
  }
}

export async function getProduct(slug: string): Promise<Product | null> {
  if (UI_ONLY) return staticProducts.find((p) => p.slug === slug) ?? null;
  try {
    return await cachedProduct(slug);
  } catch {
    return staticProducts.find((p) => p.slug === slug) ?? null;
  }
}

export async function getCollections(): Promise<CollectionSummary[]> {
  if (UI_ONLY) {
    return fallbackCollections.map((c) => ({
      slug: c.slug,
      name: c.name,
      description: c.description,
    }));
  }
  try {
    return await cachedCollections();
  } catch {
    return fallbackCollections.map((c) => ({
      slug: c.slug,
      name: c.name,
      description: c.description,
    }));
  }
}

export async function getCollectionProducts(slug: string): Promise<Product[]> {
  if (UI_ONLY) return filterStaticProducts({ collection: slug });
  try {
    return await cachedCollectionProducts(slug);
  } catch {
    // Shadow Combat is our real NFR collection: if the collection endpoint
    // hiccups, show the real catalog instead of an empty/demo collection.
    if (slug.toLowerCase() === "shadow-combat") {
      try {
        return await cachedProducts({});
      } catch {
        return [];
      }
    }
    return filterStaticProducts({ collection: slug });
  }
}

export async function getArticles(): Promise<JournalArticle[]> {
  if (UI_ONLY) return staticArticles;
  try {
    return await cachedArticles();
  } catch {
    return staticArticles;
  }
}

export async function getArticle(slug: string): Promise<JournalArticle | null> {
  if (UI_ONLY) return staticArticles.find((a) => a.slug === slug) ?? null;
  try {
    return await cachedArticle(slug);
  } catch {
    return staticArticles.find((a) => a.slug === slug) ?? null;
  }
}
