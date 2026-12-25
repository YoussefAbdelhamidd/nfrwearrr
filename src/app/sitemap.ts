import type { MetadataRoute } from "next";
import { BUNDLES } from "@/data/bundles";
import { getArticles, getCollections, getProducts } from "@/lib/catalog-data";
import { absoluteUrl, SITE_URL } from "@/lib/seo";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const now = new Date();

  const [products, collections, articles] = await Promise.all([
    getProducts().catch(() => []),
    getCollections().catch(() => []),
    getArticles().catch(() => []),
  ]);

  const staticRoutes: MetadataRoute.Sitemap = [
    {
      url: SITE_URL,
      lastModified: now,
      changeFrequency: "daily",
      priority: 1.0,
    },
    {
      url: `${SITE_URL}/shop`,
      lastModified: now,
      changeFrequency: "daily",
      priority: 0.95,
    },
    {
      url: `${SITE_URL}/bundles`,
      lastModified: now,
      changeFrequency: "weekly",
      priority: 0.9,
    },
    {
      url: `${SITE_URL}/collections`,
      lastModified: now,
      changeFrequency: "weekly",
      priority: 0.8,
    },
    {
      url: `${SITE_URL}/about`,
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.7,
    },
    {
      url: `${SITE_URL}/size-guide`,
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.7,
    },
    {
      url: `${SITE_URL}/shipping`,
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.7,
    },
    {
      url: `${SITE_URL}/faq`,
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.7,
    },
    {
      url: `${SITE_URL}/journal`,
      lastModified: now,
      changeFrequency: "weekly",
      priority: 0.65,
    },
    {
      url: `${SITE_URL}/contact`,
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.6,
    },
    {
      url: `${SITE_URL}/privacy`,
      lastModified: now,
      changeFrequency: "yearly",
      priority: 0.3,
    },
    {
      url: `${SITE_URL}/terms`,
      lastModified: now,
      changeFrequency: "yearly",
      priority: 0.3,
    },
  ];

  const bundleRoutes: MetadataRoute.Sitemap = BUNDLES.map((bundle) => ({
    url: `${SITE_URL}/bundles/${bundle.slug}`,
    lastModified: now,
    changeFrequency: "weekly",
    priority: 0.9,
    images: bundle.images.map((img) => absoluteUrl(img.src)),
  }));

  const productRoutes: MetadataRoute.Sitemap = products.map((product) => {
    const imgs = Array.from(
      new Set(
        [
          ...product.images.map((img) => absoluteUrl(img.src)),
          ...(product.cardImage ? [absoluteUrl(product.cardImage.src)] : []),
        ].filter(Boolean),
      ),
    );
    return {
      url: `${SITE_URL}/product/${product.slug}`,
      lastModified: now,
      changeFrequency: "daily",
      priority: 0.85,
      ...(imgs.length > 0 ? { images: imgs } : {}),
    };
  });

  const collectionRoutes: MetadataRoute.Sitemap = collections.map((col) => ({
    url: `${SITE_URL}/collections/${col.slug}`,
    lastModified: now,
    changeFrequency: "weekly",
    priority: 0.75,
  }));

  const articleRoutes: MetadataRoute.Sitemap = articles.map((article) => ({
    url: `${SITE_URL}/journal/${article.slug}`,
    lastModified: now,
    changeFrequency: "monthly",
    priority: 0.6,
    ...(article.image?.src ? { images: [absoluteUrl(article.image.src)] } : {}),
  }));

  return [
    ...staticRoutes,
    ...bundleRoutes,
    ...productRoutes,
    ...collectionRoutes,
    ...articleRoutes,
  ];
}
