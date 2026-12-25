import type { Metadata } from "next";
import { NOINDEX_ROBOTS } from "@/lib/seo";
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
import { SearchSkeleton } from "@/components/ui/Skeletons";

type Props = {
  searchParams: Promise<{ q?: string; tab?: string }>;
};

export async function generateMetadata({ searchParams }: Props): Promise<Metadata> {
  const { q } = await searchParams;
  return {
    robots: NOINDEX_ROBOTS,
    title: q ? `Search “${q}”` : "Search",
    description: "Search NFR products, collections, and journal.",
  };
}

export default function SearchPage({ searchParams }: Props) {
  return (
    <Suspense
      fallback={
        <SearchSkeleton />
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
  const noResults =
    Boolean(query) &&
    productHits.length === 0 &&
    collections.length === 0 &&
    journalHits.length === 0;
  // "Trending now" must come from the whole catalog: `products` is already
  // filtered by the (empty) query, so it can never feed the no-results row.
  const trending = noResults ? (await getProducts().catch(() => [])).slice(0, 4) : [];
  const activeTab = tab === "collections" || tab === "journal" ? tab : "products";

  return (
    <div className="mx-auto max-w-[var(--content-max)] px-[var(--gutter)] pb-16 pt-8 md:pt-10">
      <SearchQueryBar initialQuery={query} />

      {query && !noResults ? (
        <div className="mt-6 flex flex-wrap items-center justify-between gap-4">
          <p className="nfr-label text-fg-2">
            {total} {total === 1 ? "result" : "results"} for “{query}”
          </p>
          <p className="flex items-center gap-1.5 nfr-label text-fg-1">
            Sort: Relevance
            <Icon name="chevron-down" size={14} />
          </p>
        </div>
      ) : !query ? (
        <h1 className="font-display nfr-display-s mt-8 text-glow">Search</h1>
      ) : null}

      {noResults ? (
        <EmptySearch query={query} suggestion={suggestion} trending={trending} />
      ) : (
        <>
          {query ? (
            <div className="mt-5 flex flex-wrap gap-x-8 gap-y-2 border-b border-line">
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
                  aria-current={activeTab === key ? "page" : undefined}
                  className={`-mb-px border-b-2 py-3 nfr-label transition-colors ${
                    activeTab === key
                      ? "border-white text-fg-1"
                      : "border-transparent text-fg-3 hover:text-fg-1"
                  }`}
                >
                  {label}
                </Link>
              ))}
            </div>
          ) : null}

          {activeTab === "products" ? (
            <div className="mt-8 grid grid-cols-2 gap-x-4 gap-y-10 md:grid-cols-4 md:gap-x-5">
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

          {activeTab === "journal" || (journalHits.length > 0 && activeTab === "products") ? (
            <JournalList
              articles={journalHits.slice(0, activeTab === "journal" ? 6 : 2)}
              heading={activeTab !== "journal"}
            />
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
    <div className="pb-4 pt-14 text-center md:pt-20">
      <Icon name="search" size={56} className="mx-auto text-fg-1 drop-shadow-[0_0_14px_rgba(255,255,255,0.55)]" />
      <h1 className="font-display nfr-display-s mx-auto mt-6 max-w-[16ch] text-glow md:max-w-none">
        No results for “{query}”
      </h1>
      <p className="mx-auto mt-4 max-w-md text-sm text-fg-3">
        {suggestion
          ? `Did you mean “${suggestion}”? Check the spelling or try a broader word like “tee” or “black”.`
          : "Check the spelling or try a broader word like “tee” or “black”."}
      </p>
      <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
        {suggestion ? (
          <Button href={`/search?q=${encodeURIComponent(suggestion)}`} className="w-full shadow-[var(--glow-btn)] sm:w-auto">
            Search “{suggestion}”
          </Button>
        ) : null}
        <Button href="/shop" variant="secondary" className="w-full shadow-[var(--glow-outline)] sm:w-auto">
          Shop all
        </Button>
      </div>

      <div className="mt-14">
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
        <div className="mt-16 text-start">
          <div className="mb-6 flex items-center gap-6">
            <h2 className="nfr-label shrink-0 text-fg-1">Trending now</h2>
            <span aria-hidden className="h-px flex-1 bg-gradient-to-r from-white/50 to-transparent rtl:bg-gradient-to-l" />
            <Link href="/shop" className="nfr-label shrink-0 text-fg-1 hover:text-fg-2">
              View all →
            </Link>
          </div>
          <div className="grid grid-cols-2 gap-x-4 gap-y-10 md:grid-cols-4 md:gap-x-5">
            {trending.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </div>
      ) : null}
    </div>
  );
}

function JournalList({
  articles,
  heading,
}: {
  articles: Awaited<ReturnType<typeof getArticles>>;
  heading: boolean;
}) {
  return (
    <div className={heading ? "mt-16" : "mt-8"}>
      {heading ? (
        <div className="mb-6 flex items-center gap-6">
          <p className="nfr-label shrink-0 text-fg-1">From the journal</p>
          <span aria-hidden className="h-px flex-1 bg-gradient-to-r from-white/50 to-transparent rtl:bg-gradient-to-l" />
        </div>
      ) : null}
      <div className="grid gap-x-10 gap-y-6 md:grid-cols-2">
        {articles.map((article) => (
          <Link
            key={article.slug}
            href={`/journal/${article.slug}`}
            className="group flex items-center gap-5"
          >
            <div className="relative h-[60px] w-[100px] shrink-0 overflow-hidden bg-ink-900 md:h-[72px] md:w-[120px]">
              <Image
                src={article.image.src}
                alt={article.image.alt}
                fill
                className="object-cover transition-transform group-hover:scale-[1.05]"
                sizes="120px"
              />
            </div>
            <div className="min-w-0">
              <p className="nfr-label text-fg-3">Journal · {article.dateLabel}</p>
              <h3 className="font-display mt-1.5 text-[clamp(16px,1.6vw,22px)] leading-[1.05] text-fg-1 group-hover:text-glow">
                {article.title}
              </h3>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
