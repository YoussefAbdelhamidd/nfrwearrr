import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Suspense } from "react";
import { connection } from "next/server";
import { fallbackCollections, presentCollection } from "@/data/collections";
import { didYouMean, POPULAR_SEARCHES } from "@/lib/search";
import { getArticles, getCollections, getProducts } from "@/lib/catalog-data";
import { ProductCard } from "@/components/shop/ProductCard";
import { Button } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";
import { SearchQueryBar } from "@/components/search/SearchQueryBar";

type Props = {
  searchParams: Promise<{ q?: string; tab?: string }>;
};

export async function generateMetadata({ searchParams }: Props): Promise<Metadata> {
  const { q } = await searchParams;
  return {
    title: q ? `Search “${q}”` : "Search",
    description: "Search NFR products, collections, and journal.",
  };
}

export default function SearchPage({ searchParams }: Props) {
  return (
    <Suspense
      fallback={
        <p className="px-[var(--gutter)] py-16 text-sm text-fg-3">Searching…</p>
      }
    >
      <SearchResults searchParams={searchParams} />
    </Suspense>
  );
}

async function SearchResults({ searchParams }: Props) {
  await connection();
  const { q = "", tab = "products" } = await searchParams;
  const query = q.trim();
  const [products, collectionsApi, articles] = await Promise.all([
    query ? getProducts({ q: query }) : getProducts(),
    getCollections().catch(() => []),
    getArticles().catch(() => []),
  ]);

  const collections =
    (collectionsApi.length ? collectionsApi : [...fallbackCollections]).filter((c) =>
      query
        ? c.name.toLowerCase().includes(query.toLowerCase()) ||
          c.slug.toLowerCase().includes(query.toLowerCase().replace(/\s+/g, "-"))
        : true,
    );

  const journalHits = articles.filter((a) =>
    query
      ? a.title.toLowerCase().includes(query.toLowerCase()) ||
        a.summary.toLowerCase().includes(query.toLowerCase())
      : a.featured,
  );

  const productHits = query
    ? products
    : products.filter((p) => p.featured).slice(0, 8);

  const suggestion = query && productHits.length === 0 ? didYouMean(query) : null;
  const total = productHits.length + collections.length + journalHits.length;
  const activeTab = tab === "collections" || tab === "journal" ? tab : "products";

  return (
    <div className="mx-auto max-w-[var(--content-max)] px-[var(--gutter)] pb-16 pt-8 md:pt-10">
      <SearchQueryBar initialQuery={query} />

      {query ? (
        <div className="mt-8 flex flex-wrap items-end justify-between gap-4 border-b border-line pb-4">
          <p className="nfr-label text-fg-2">
            {total} results for ‘{query}’
          </p>
          <p className="nfr-label text-fg-3">Sort: Relevance</p>
        </div>
      ) : (
        <h1 className="font-display nfr-display-s mt-8 text-glow">Search</h1>
      )}

      {query && productHits.length === 0 && collections.length === 0 && journalHits.length === 0 ? (
        <EmptySearch query={query} suggestion={suggestion} trending={products.slice(0, 4)} />
      ) : (
        <>
          {query ? (
            <div className="mt-6 flex flex-wrap gap-2">
              {(
                [
                  ["products", `Products (${productHits.length})`],
                  ["collections", `Collections (${collections.length})`],
                  ["journal", `Journal (${journalHits.length})`],
                ] as const
              ).map(([key, label]) => (
                <Link
                  key={key}
                  href={`/search?q=${encodeURIComponent(query)}&tab=${key}`}
                  className={`border px-3 py-2 nfr-label ${
                    activeTab === key
                      ? "border-white bg-white text-black"
                      : "border-line-strong text-fg-1"
                  }`}
                >
                  {label}
                </Link>
              ))}
            </div>
          ) : null}

          {activeTab === "products" ? (
            <div className="mt-8 grid grid-cols-2 gap-4 md:grid-cols-4 md:gap-5">
              {productHits.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          ) : null}

          {activeTab === "collections" ? (
            <div className="mt-8 grid gap-4 md:grid-cols-2">
              {collections.map((c) => {
                const presentation = presentCollection(c.slug);
                return (
                  <Link
                    key={c.slug}
                    href={`/collections/${c.slug}`}
                    className="group relative min-h-[240px] overflow-hidden border border-line"
                  >
                    <Image
                      src={presentation.image.src}
                      alt={presentation.image.alt}
                      fill
                      className="object-cover transition-transform group-hover:scale-[1.03]"
                      sizes="50vw"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-ink-1000 via-ink-1000/40 to-transparent" />
                    <div className="absolute inset-x-0 bottom-0 p-6">
                      <p className="nfr-label text-fg-2">{presentation.eyebrow}</p>
                      <h2 className="font-display mt-2 text-[36px] text-glow">{c.name}</h2>
                    </div>
                  </Link>
                );
              })}
            </div>
          ) : null}

          {activeTab === "journal" || (!query && journalHits.length > 0) ? (
            <div className={activeTab === "journal" ? "mt-8" : "mt-14"}>
              {activeTab !== "journal" ? (
                <p className="mb-6 nfr-label text-fg-1">From the journal</p>
              ) : null}
              <div className="grid gap-4 md:grid-cols-2">
                {journalHits.slice(0, 4).map((article) => (
                  <Link
                    key={article.slug}
                    href={`/journal/${article.slug}`}
                    className="group grid overflow-hidden border border-line sm:grid-cols-[160px_1fr]"
                  >
                    <div className="relative min-h-[140px] bg-ink-900">
                      <Image
                        src={article.image.src}
                        alt={article.image.alt}
                        fill
                        className="object-cover transition-transform group-hover:scale-[1.03]"
                        sizes="200px"
                      />
                    </div>
                    <div className="flex flex-col justify-center p-5">
                      <p className="nfr-label text-fg-3">
                        Journal · {article.dateLabel}
                      </p>
                      <h3 className="mt-2 text-[16px] font-semibold uppercase tracking-[0.06em] text-fg-1">
                        {article.title}
                      </h3>
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          ) : null}

          {query && activeTab === "products" && journalHits.length > 0 ? (
            <div className="mt-14">
              <p className="mb-6 nfr-label text-fg-1">From the journal</p>
              <div className="grid gap-4 md:grid-cols-2">
                {journalHits.slice(0, 2).map((article) => (
                  <Link
                    key={article.slug}
                    href={`/journal/${article.slug}`}
                    className="group grid overflow-hidden border border-line sm:grid-cols-[160px_1fr]"
                  >
                    <div className="relative min-h-[140px] bg-ink-900">
                      <Image
                        src={article.image.src}
                        alt={article.image.alt}
                        fill
                        className="object-cover"
                        sizes="200px"
                      />
                    </div>
                    <div className="flex flex-col justify-center p-5">
                      <p className="nfr-label text-fg-3">Journal · {article.dateLabel}</p>
                      <h3 className="mt-2 text-[16px] font-semibold uppercase tracking-[0.06em] text-fg-1">
                        {article.title}
                      </h3>
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          ) : null}
        </>
      )}
    </div>
  );
}

function EmptySearch({
  query,
  suggestion,
  trending,
}: {
  query: string;
  suggestion: string | null;
  trending: Awaited<ReturnType<typeof getProducts>>;
}) {
  return (
    <div className="py-16 text-center">
      <Icon name="search" size={40} className="mx-auto text-fg-1" />
      <h1 className="font-display nfr-display-s mt-6 text-glow">
        No results for ‘{query}’
      </h1>
      <p className="mx-auto mt-4 max-w-md text-sm text-fg-3">
        {suggestion
          ? `Did you mean ‘${suggestion}’? Check the spelling or try a broader word like ‘tee’ or ‘black’.`
          : "Check the spelling or try a broader word like ‘tee’ or ‘black’."}
      </p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        {suggestion ? (
          <Button href={`/search?q=${encodeURIComponent(suggestion)}`}>
            Search “{suggestion}”
          </Button>
        ) : null}
        <Button href="/shop" variant="secondary">
          Shop all
        </Button>
      </div>

      <div className="mt-10">
        <p className="nfr-label text-fg-3">Popular searches</p>
        <div className="mt-4 flex flex-wrap justify-center gap-2">
          {POPULAR_SEARCHES.map((term) => (
            <Link
              key={term}
              href={`/search?q=${encodeURIComponent(term)}`}
              className="border border-line-strong px-3 py-2 nfr-label text-fg-1 hover:shadow-[var(--glow-outline)]"
            >
              {term}
            </Link>
          ))}
        </div>
      </div>

      {trending.length > 0 ? (
        <div className="mt-14 text-left">
          <div className="mb-6 flex items-end justify-between border-b border-line pb-4">
            <h2 className="nfr-label text-fg-1">Trending now</h2>
            <Link href="/shop" className="nfr-label text-fg-2 hover:text-fg-1">
              View all →
            </Link>
          </div>
          <div className="grid grid-cols-2 gap-4 md:grid-cols-4 md:gap-5">
            {trending.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </div>
      ) : null}
    </div>
  );
}
