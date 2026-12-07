import { cacheLife, cacheTag } from "next/cache";
import { ApiError, apiRequest, catalogBase } from "@/lib/api";
import {
  mapArticle,
  mapCollection,
  mapProduct,
  mapProducts,
  type CollectionSummary,
  type JournalArticle,
  type Product,
} from "@/lib/catalog";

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
    const { data } = await apiRequest<ListResponse>(catalogBase(), `/products?${params.toString()}`);
    const batch = listOf(data);
    all.push(...batch);
    const metaTotal = data.meta?.total;
    total = typeof metaTotal === "number" ? metaTotal : batch.length;
    if (batch.length === 0 || !data.meta || all.length >= total) break;
    page += 1;
  }

  return mapProducts(all);
}

export async function getProducts(query: CatalogQuery = {}): Promise<Product[]> {
  "use cache";
  cacheLife("minutes");
  cacheTag("products");
  return fetchProductPages(query);
}

export async function getProduct(slug: string): Promise<Product | null> {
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

export async function getCollections(): Promise<CollectionSummary[]> {
  "use cache";
  cacheLife("minutes");
  cacheTag("collections");
  const { data } = await apiRequest<ListResponse>(catalogBase(), "/collections");
  return listOf(data)
    .map(mapCollection)
    .filter((collection): collection is CollectionSummary => collection != null);
}

export async function getCollectionProducts(slug: string): Promise<Product[]> {
  "use cache";
  cacheLife("minutes");
  cacheTag("collections");
  const { data } = await apiRequest<{ data?: unknown }>(
    catalogBase(),
    `/collections/${encodeURIComponent(slug)}`,
  );
  const record =
    data.data && typeof data.data === "object" ? (data.data as { products?: unknown }) : null;
  const products = Array.isArray(record?.products) ? record.products : [];
  return mapProducts(products);
}

export async function getArticles(): Promise<JournalArticle[]> {
  "use cache";
  cacheLife("minutes");
  cacheTag("journal");
  const { data } = await apiRequest<ListResponse>(catalogBase(), "/journal");
  return listOf(data)
    .map((item, index) => mapArticle(item, index))
    .filter((article): article is JournalArticle => article != null);
}

export async function getArticle(slug: string): Promise<JournalArticle | null> {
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
