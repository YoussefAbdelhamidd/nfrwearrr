"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import type { CollectionSummary, Product } from "@/lib/catalog";
import { Button } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";
import { ProductCard } from "@/components/shop/ProductCard";
import { cn } from "@/lib/cn";

type SortKey = "featured" | "newest" | "price-asc" | "price-desc" | "best";

const PAGE_SIZE = 12;
const COLLECTION_PAGE_SIZE = 8;
/** Interlude banner sits after this many products in collection mode. */
const INTERLUDE_AFTER = 4;
const QUICK_CATEGORIES = ["all", "hoodies", "sweatpants", "tees", "accessories"] as const;

type Props = {
  products: Product[];
  collections?: CollectionSummary[];
  initialCategory?: string | null;
  initialQuery?: string | null;
  mode?: "shop" | "collection";
  title?: string;
  eyebrow?: string;
  /** Short uppercase line between the title and the description (collection hero). */
  tagline?: string;
  description?: string;
  heroImage?: { src: string; alt: string } | null;
  /** Full-width banner rendered inside the grid after the first row (collection mode). */
  interlude?: React.ReactNode;
};

function colorSwatch(hex: string | undefined, label: string) {
  if (hex) return hex;
  const key = label.toLowerCase();
  if (key.includes("black")) return "#111111";
  if (key.includes("grey") || key.includes("gray")) return "#8a8a8a";
  if (key.includes("ash")) return "#bdbdbd";
  if (key.includes("white")) return "#ffffff";
  return "#3a3a3a";
}

export function ShopClient({
  products,
  collections = [],
  initialCategory = null,
  initialQuery = null,
  mode = "shop",
  title,
  eyebrow,
  tagline,
  description,
  heroImage,
  interlude,
}: Props) {
  const router = useRouter();
  const [category, setCategory] = useState<string>(initialCategory || "all");
  const [color, setColor] = useState<string>("all");
  const [size, setSize] = useState<string>("all");
  const isCollection = mode === "collection";
  const pageSize = isCollection ? COLLECTION_PAGE_SIZE : PAGE_SIZE;
  const [sort, setSort] = useState<SortKey>(isCollection ? "newest" : "featured");
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(!isCollection);
  const [visible, setVisible] = useState(pageSize);
  const [priceMin, setPriceMin] = useState("");
  const [priceMax, setPriceMax] = useState("");

  useEffect(() => {
    setVisible(pageSize);
  }, [category, color, size, sort, priceMin, priceMax, pageSize]);

  const categories = useMemo(
    () => [...new Set(products.map((p) => p.category).filter(Boolean))].sort(),
    [products],
  );
  const colorOptions = useMemo(() => {
    const map = new Map<string, string>();
    for (const product of products) {
      for (const c of product.colors) {
        if (!map.has(c.label)) map.set(c.label, c.hex);
      }
    }
    return [...map.entries()].map(([label, hex]) => ({ label, hex }));
  }, [products]);
  const sizeOptions = useMemo(
    () => [...new Set(products.flatMap((p) => p.sizes))].sort(sizeSort),
    [products],
  );

  const filtered = useMemo(() => {
    let list = [...products];
    const q = initialQuery?.trim().toLowerCase();
    if (q) {
      list = list.filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.category.toLowerCase().includes(q) ||
          p.description.toLowerCase().includes(q),
      );
    }
    if (category !== "all") {
      const needle = category.toLowerCase();
      list = list.filter(
        (p) =>
          p.category.toLowerCase().includes(needle) ||
          p.categorySlug.toLowerCase().includes(needle) ||
          p.name.toLowerCase().includes(needle),
      );
    }
    if (color !== "all") {
      list = list.filter((p) =>
        p.colors.some((c) => c.label.toLowerCase() === color.toLowerCase()),
      );
    }
    if (size !== "all") {
      list = list.filter((p) => p.sizes.includes(size));
    }
    const min = Number(priceMin);
    const max = Number(priceMax);
    if (!Number.isNaN(min) && priceMin !== "") list = list.filter((p) => p.price >= min);
    if (!Number.isNaN(max) && priceMax !== "") list = list.filter((p) => p.price <= max);

    switch (sort) {
      case "price-asc":
        list.sort((a, b) => a.price - b.price);
        break;
      case "price-desc":
        list.sort((a, b) => b.price - a.price);
        break;
      case "newest":
        list.reverse();
        break;
      case "best":
        list.sort((a, b) => Number(b.featured) - Number(a.featured));
        break;
      default:
        list.sort((a, b) => Number(b.featured) - Number(a.featured));
        break;
    }
    return list;
  }, [category, color, initialQuery, priceMax, priceMin, products, size, sort]);

  const shown = filtered.slice(0, visible);
  const activeChips: { key: string; label: string; clear: () => void }[] = [];
  if (category !== "all") {
    activeChips.push({ key: "cat", label: category, clear: () => setCategory("all") });
  }
  if (color !== "all") {
    activeChips.push({ key: "color", label: color, clear: () => setColor("all") });
  }
  if (size !== "all") {
    activeChips.push({ key: "size", label: size, clear: () => setSize("all") });
  }

  const clear = () => {
    setCategory("all");
    setColor("all");
    setSize("all");
    setSort(isCollection ? "newest" : "featured");
    setPriceMin("");
    setPriceMax("");
  };

  const heading = title ?? (mode === "collection" ? "Collection" : "Shop all");
  const crumb =
    mode === "collection"
      ? [
          { label: "Home", href: "/" },
          { label: "Collections", href: "/collections" },
          { label: heading, href: null },
        ]
      : [
          { label: "Home", href: "/" },
          { label: "Shop", href: null },
        ];

  const filterPanel = (
    <div className="space-y-8">
      <FilterBlock title="Category">
        <ul className="space-y-2">
          {categories.length === 0 ? (
            <li className="text-sm text-fg-3">No categories yet.</li>
          ) : (
            categories.map((c) => {
              const count = products.filter((p) => p.category === c).length;
              return (
                <li key={c}>
                  <label className="flex min-h-10 cursor-pointer items-center gap-3 text-sm text-fg-2">
                    <input
                      type="checkbox"
                      checked={category === c}
                      onChange={() => setCategory(category === c ? "all" : c)}
                      className="size-4 appearance-none border border-line-strong checked:border-fg-1 checked:bg-fg-1"
                    />
                    <span className="flex-1 text-fg-1">{c}</span>
                    <span className="text-fg-3">({count})</span>
                  </label>
                </li>
              );
            })
          )}
        </ul>
      </FilterBlock>

      {mode === "shop" && collections.length > 0 ? (
        <FilterBlock title="Collection">
          <ul className="space-y-2">
            {collections.map((c) => (
              <li key={c.slug}>
                <button
                  type="button"
                  onClick={() => router.push(`/collections/${c.slug}`)}
                  className="flex min-h-10 w-full items-center gap-3 text-left text-sm text-fg-1 hover:text-fg-2"
                >
                  <span className="size-4 border border-line-strong" aria-hidden />
                  {c.name}
                </button>
              </li>
            ))}
          </ul>
        </FilterBlock>
      ) : null}

      <FilterBlock title="Size">
        <div className="grid grid-cols-3 gap-2">
          {sizeOptions.map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => setSize(size === s ? "all" : s)}
              className={cn(
                "min-h-11 border text-xs font-semibold uppercase tracking-[0.12em] transition-[box-shadow,background-color]",
                size === s
                  ? "border-white bg-white text-black shadow-[var(--glow-sm)]"
                  : "border-line-strong text-fg-1 hover:shadow-[var(--glow-outline)]",
              )}
            >
              {s}
            </button>
          ))}
        </div>
      </FilterBlock>

      <FilterBlock title="Color">
        <ul className="space-y-3">
          {colorOptions.map((c) => (
            <li key={c.label}>
              <button
                type="button"
                onClick={() => setColor(color === c.label ? "all" : c.label)}
                className="flex min-h-10 w-full items-center gap-3 text-left text-sm text-fg-1"
              >
                <span
                  className={cn(
                    "size-5 rounded-full border",
                    color === c.label ? "border-fg-1 shadow-[var(--glow-sm)]" : "border-line-strong",
                  )}
                  style={{ backgroundColor: colorSwatch(c.hex, c.label) }}
                />
                {c.label}
              </button>
            </li>
          ))}
        </ul>
      </FilterBlock>

      <FilterBlock title="Price (EGP)">
        <div className="grid grid-cols-2 gap-2">
          <input
            inputMode="numeric"
            placeholder="Min"
            value={priceMin}
            onChange={(e) => setPriceMin(e.target.value.replace(/[^\d]/g, ""))}
            className="min-h-11 border border-line-strong bg-ink-1000 px-3 text-sm text-fg-1 outline-none focus-visible:shadow-[var(--focus-ring)]"
            aria-label="Minimum price"
          />
          <input
            inputMode="numeric"
            placeholder="Max"
            value={priceMax}
            onChange={(e) => setPriceMax(e.target.value.replace(/[^\d]/g, ""))}
            className="min-h-11 border border-line-strong bg-ink-1000 px-3 text-sm text-fg-1 outline-none focus-visible:shadow-[var(--focus-ring)]"
            aria-label="Maximum price"
          />
        </div>
      </FilterBlock>
    </div>
  );

  return (
    <>
      {mode === "collection" && heroImage ? (
        <section className="relative flex min-h-[600px] overflow-hidden border-b border-line md:min-h-[620px]">
          <Image
            src={heroImage.src}
            alt={heroImage.alt}
            fill
            priority
            quality={90}
            className="object-cover object-[50%_20%] md:object-[60%_15%]"
            sizes="100vw"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-ink-1000/60 via-ink-1000/10 to-transparent" />
          <div className="absolute inset-0 bg-gradient-to-t from-ink-1000/90 via-ink-1000/10 to-ink-1000/30" />
          <div className="relative z-10 mx-auto flex w-full max-w-[var(--content-max)] flex-col justify-end px-[var(--gutter)] pb-10 pt-24 md:pb-14">
            <Breadcrumbs items={crumb} />
            {eyebrow ? <p className="nfr-label mt-4 text-fg-1">{eyebrow}</p> : null}
            <h1 className="font-display nfr-display-hero mt-3 max-w-[8.2em] text-glow">
              {heading}
            </h1>
            {tagline ? <p className="nfr-label mt-6 text-fg-1">{tagline}</p> : null}
            {description ? (
              <p className="mt-4 max-w-[34rem] text-base leading-relaxed text-fg-2 md:text-[15px]">
                {description}
              </p>
            ) : null}
          </div>
        </section>
      ) : (
        <section className="border-b border-line">
          <div className="mx-auto max-w-[var(--content-max)] px-[var(--gutter)] pb-8 pt-10 md:pb-10 md:pt-12">
            <Breadcrumbs items={crumb} />
            <h1 className="font-display nfr-display-m mt-6 text-glow">{heading}</h1>
            {description ? (
              <p className="mt-3 max-w-xl text-sm text-fg-3">{description}</p>
            ) : null}

            {mode === "shop" ? (
              <div className="mt-8 flex gap-2 overflow-x-auto pb-1">
                {QUICK_CATEGORIES.map((key) => {
                  const label = key === "all" ? "All" : key;
                  const active =
                    key === "all" ? category === "all" : category.toLowerCase() === key;
                  return (
                    <button
                      key={key}
                      type="button"
                      onClick={() => setCategory(key === "all" ? "all" : key)}
                      className={cn(
                        "shrink-0 border px-4 py-2 nfr-label transition-[background-color,box-shadow]",
                        active
                          ? "border-white bg-white text-black shadow-[var(--glow-sm)]"
                          : "border-line-strong text-fg-1 hover:shadow-[var(--glow-outline)]",
                      )}
                    >
                      {label}
                    </button>
                  );
                })}
              </div>
            ) : null}
          </div>
        </section>
      )}

      <section className="mx-auto max-w-[var(--content-max)] px-[var(--gutter)] py-8 md:py-10">
        {isCollection ? (
          <div className="mb-6 flex items-center justify-between gap-4 border-y border-line">
            <button
              type="button"
              onClick={() => {
                if (typeof window !== "undefined" && window.matchMedia("(min-width: 1024px)").matches) {
                  setSidebarOpen((v) => !v);
                } else {
                  setFiltersOpen(true);
                }
              }}
              className="flex min-h-14 items-center gap-3 nfr-label text-fg-1 hover:text-fg-2"
              aria-expanded={sidebarOpen}
            >
              <Icon name="filter" size={16} />
              Filter{activeChips.length ? ` (${activeChips.length})` : ""}
            </button>
            <label className="flex min-h-14 items-center gap-2 nfr-label text-fg-1">
              <span className="sr-only">Sort</span>
              <select
                value={sort}
                onChange={(e) => setSort(e.target.value as SortKey)}
                className="nfr-label cursor-pointer bg-transparent text-right outline-none"
              >
                <option value="featured">Sort: Featured</option>
                <option value="newest">Sort: Newest</option>
                <option value="price-asc">Sort: Price low to high</option>
                <option value="price-desc">Sort: Price high to low</option>
                <option value="best">Sort: Best selling</option>
              </select>
            </label>
          </div>
        ) : (
          <div className="mb-5 flex items-center gap-3 lg:hidden">
            <button
              type="button"
              onClick={() => setFiltersOpen(true)}
              className="flex min-h-12 flex-1 items-center justify-center gap-2 border border-line-strong nfr-label text-fg-1"
            >
              <Icon name="filter" size={16} />
              Filter{activeChips.length ? ` (${activeChips.length})` : ""}
            </button>
            <label className="flex min-h-12 flex-1 items-center justify-center border border-line-strong px-3">
              <span className="sr-only">Sort</span>
              <select
                value={sort}
                onChange={(e) => setSort(e.target.value as SortKey)}
                className="w-full bg-transparent nfr-label text-fg-1 outline-none"
              >
                <option value="featured">Sort: Featured</option>
                <option value="newest">Newest</option>
                <option value="price-asc">Price: low to high</option>
                <option value="price-desc">Price: high to low</option>
                <option value="best">Best selling</option>
              </select>
            </label>
          </div>
        )}

        {activeChips.length > 0 ? (
          <div className="mb-5 flex flex-wrap items-center gap-2">
            {activeChips.map((chip) => (
              <button
                key={chip.key}
                type="button"
                onClick={chip.clear}
                className="inline-flex items-center gap-2 border border-line-strong px-3 py-1.5 nfr-label text-fg-1"
              >
                {chip.label}
                <Icon name="close" size={12} />
              </button>
            ))}
            <button
              type="button"
              onClick={clear}
              className="nfr-label text-fg-3 hover:text-fg-1"
            >
              Clear all
            </button>
            <span className="ml-auto nfr-label text-fg-3 lg:hidden">
              {filtered.length} items
            </span>
          </div>
        ) : null}

        <div
          className={cn(
            "grid gap-10",
            sidebarOpen ? "lg:grid-cols-[220px_1fr]" : "lg:grid-cols-1",
          )}
        >
          {sidebarOpen ? (
            <aside className="hidden lg:block">{filterPanel}</aside>
          ) : null}

          <div>
            <div
              className={cn(
                "mb-6 hidden items-center justify-between gap-4 border-b border-line pb-4",
                !isCollection && "lg:flex",
              )}
            >
              <button
                type="button"
                onClick={() => setSidebarOpen((v) => !v)}
                className="nfr-label text-fg-2 hover:text-fg-1"
              >
                {sidebarOpen ? "Hide filters" : "Show filters"}
              </button>
              <div className="flex items-center gap-4">
                <p className="nfr-label text-fg-2">{filtered.length} products</p>
                <label className="flex items-center gap-2 nfr-label text-fg-1">
                  <span className="text-fg-3">Sort</span>
                  <select
                    value={sort}
                    onChange={(e) => setSort(e.target.value as SortKey)}
                    className="bg-transparent outline-none"
                  >
                    <option value="featured">Featured</option>
                    <option value="newest">Newest</option>
                    <option value="price-asc">Price: low to high</option>
                    <option value="price-desc">Price: high to low</option>
                    <option value="best">Best selling</option>
                  </select>
                </label>
              </div>
            </div>

            {filtered.length === 0 ? (
              <EmptyState onClear={clear} />
            ) : (
              <>
                <div
                  className={cn(
                    "grid grid-cols-2 gap-4 md:gap-5",
                    mode === "collection" ? "lg:grid-cols-4" : "lg:grid-cols-3",
                  )}
                >
                  {shown.flatMap((product, index) => {
                    const card = (
                      <ProductCard
                        key={product.id}
                        product={product}
                        priority={index < 4}
                        sizes="(max-width:768px) 50vw, 25vw"
                      />
                    );
                    return interlude && index === INTERLUDE_AFTER - 1 && shown.length > INTERLUDE_AFTER
                      ? [card, <div key="interlude" className="col-span-full">{interlude}</div>]
                      : [card];
                  })}
                  {interlude && shown.length <= INTERLUDE_AFTER ? (
                    <div className="col-span-full mt-4">{interlude}</div>
                  ) : null}
                </div>

                <div className="mt-10 flex flex-col items-center gap-4">
                  <p className="nfr-label text-fg-3">
                    Showing {shown.length} of {filtered.length}
                  </p>
                  <div className="h-px w-full max-w-md bg-line">
                    <div
                      className="h-px bg-fg-1 transition-[width] duration-[var(--dur-base)]"
                      style={{
                        width: `${Math.min(100, (shown.length / Math.max(filtered.length, 1)) * 100)}%`,
                      }}
                    />
                  </div>
                  {shown.length < filtered.length ? (
                    <Button
                      variant="secondary"
                      onClick={() => setVisible((v) => v + pageSize)}
                    >
                      Load more
                    </Button>
                  ) : null}
                </div>
              </>
            )}
          </div>
        </div>
      </section>

      {filtersOpen ? (
        <div className="fixed inset-0 z-[var(--z-drawer)] lg:hidden">
          <button
            type="button"
            className="absolute inset-0 bg-black/70"
            aria-label="Close filters"
            onClick={() => setFiltersOpen(false)}
          />
          <div className="absolute bottom-0 left-0 right-0 max-h-[85vh] overflow-y-auto border-t border-line bg-ink-950 p-6">
            <div className="mb-6 flex items-center justify-between">
              <p className="nfr-label text-fg-1">Filters</p>
              <button
                type="button"
                onClick={() => setFiltersOpen(false)}
                className="flex h-11 w-11 items-center justify-center text-fg-1 focus-ring"
                aria-label="Close"
              >
                <Icon name="close" />
              </button>
            </div>
            {filterPanel}
            <Button className="mt-8 w-full" onClick={() => setFiltersOpen(false)}>
              Show {filtered.length} results
            </Button>
          </div>
        </div>
      ) : null}
    </>
  );
}

function FilterBlock({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <div>
      <p className="mb-4 nfr-label text-fg-1">{title}</p>
      {children}
    </div>
  );
}

function Breadcrumbs({
  items,
}: {
  items: { label: string; href: string | null }[];
}) {
  return (
    <nav aria-label="Breadcrumb" className="nfr-label text-fg-3">
      <ol className="flex flex-wrap items-center gap-2">
        {items.map((item, index) => (
          <li key={item.label} className="flex items-center gap-2">
            {index > 0 ? <span aria-hidden>/</span> : null}
            {item.href ? (
              <Link href={item.href} className="hover:text-fg-1">
                {item.label}
              </Link>
            ) : (
              <span className="text-fg-2">{item.label}</span>
            )}
          </li>
        ))}
      </ol>
    </nav>
  );
}

function EmptyState({ onClear }: { onClear: () => void }) {
  return (
    <div className="flex flex-col items-center px-4 py-20 text-center">
      <Image
        src="/brand/eye-of-horus.svg"
        alt=""
        width={72}
        height={56}
        className="opacity-90"
        style={{ filter: "var(--eye-filter)" }}
        unoptimized
      />
      <h2 className="font-display nfr-display-s mt-8 text-glow">Nothing in the shadows</h2>
      <p className="mt-4 max-w-md text-sm leading-relaxed text-fg-3">
        No products match these filters. Remove a filter or browse everything.
      </p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <Button type="button" onClick={onClear}>
          Clear filters
        </Button>
        <Button href="/shop" variant="secondary">
          Shop all
        </Button>
      </div>
    </div>
  );
}

function sizeSort(a: string, b: string) {
  const order = ["XS", "S", "M", "L", "XL", "XXL"];
  const ia = order.indexOf(a.toUpperCase());
  const ib = order.indexOf(b.toUpperCase());
  if (ia === -1 && ib === -1) return a.localeCompare(b);
  if (ia === -1) return 1;
  if (ib === -1) return -1;
  return ia - ib;
}
