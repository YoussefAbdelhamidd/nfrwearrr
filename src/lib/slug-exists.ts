import { fallbackCollections } from "@/data/collections";
import { staticArticles } from "@/data/journal";
import { staticProducts } from "@/data/products";
import { catalogBase } from "@/lib/api";
import { UI_ONLY } from "@/lib/ui-mode";

export type SlugKind = "product" | "collections" | "journal";

const API_PATH: Record<SlugKind, string> = {
  product: "products",
  collections: "collections",
  journal: "journal",
};

function inFixtures(kind: SlugKind, slug: string) {
  switch (kind) {
    case "product":
      return staticProducts.some((p) => p.slug === slug);
    case "collections":
      return fallbackCollections.some((c) => c.slug === slug);
    case "journal":
      return staticArticles.some((a) => a.slug === slug);
  }
}

/**
 * Used by the proxy to give unknown slugs a real HTTP 404.
 *
 * With Cache Components the page body streams inside <Suspense>, so a
 * `notFound()` thrown there can no longer change the status code (headers are
 * already sent as 200). The proxy runs before rendering, so it can.
 *
 * Fails open: anything other than a definite "not found" counts as existing,
 * so an API hiccup never turns a valid URL into a 404.
 */
export async function slugExists(kind: SlugKind, slug: string): Promise<boolean> {
  if (inFixtures(kind, slug)) return true;
  if (UI_ONLY) return false;
  try {
    const res = await fetch(
      `${catalogBase()}/${API_PATH[kind]}/${encodeURIComponent(slug)}`,
      {
        headers: { Accept: "application/json" },
        cache: "no-store",
        signal: AbortSignal.timeout(4000),
      },
    );
    return res.status !== 404;
  } catch {
    return true;
  }
}
