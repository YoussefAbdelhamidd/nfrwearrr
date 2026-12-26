"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useId, useMemo, useRef, useState } from "react";
import type { CollectionSummary, Product } from "@/lib/catalog";
import { Button } from "@/components/ui/Button";
import { HeroEye } from "@/components/ui/HeroEye";
import { Icon } from "@/components/ui/Icon";
import { ProductCard } from "@/components/shop/ProductCard";
import { cn } from "@/lib/cn";
import { categoriesWithProducts } from "@/lib/shop-categories";

type SortKey = "featured" | "newest" | "price-asc" | "price-desc" | "best";

const PAGE_SIZE = 12;
const COLLECTION_PAGE_SIZE = 8;
/** Interlude banner sits after this many products in collection mode. */
const INTERLUDE_AFTER = 4;

type Props = {
  products: Product[];
  collections?: CollectionSummary[];
  /** Product ids per collection slug, so the shop sidebar can filter by collection. */
  collectionMembers?: Record<string, string[]>;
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

const SORT_OPTIONS: { value: SortKey; label: string }[] = [
  { value: "featured", label: "Featured" },
  { value: "newest", label: "Newest" },
  { value: "price-asc", label: "Price: low to high" },
  { value: "price-desc", label: "Price: high to low" },
  { value: "best", label: "Best selling" },
];

function toggle(list: string[], value: string) {
  return list.includes(value) ? list.filter((v) => v !== value) : [...list, value];
}

function matchesCategory(p: Product, needle: string) {
  const n = needle.toLowerCase();
  return (
    p.category.toLowerCase().includes(n) ||
    p.categorySlug.toLowerCase().includes(n) ||
    p.name.toLowerCase().includes(n)
  );
}

export function ShopClient({
  products,
  collections = [],
  collectionMembers = {},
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
  const isCollection = mode === "collection";
  const pageSize = isCollection ? COLLECTION_PAGE_SIZE : PAGE_SIZE;
  const [cats, setCats] = useState<string[]>(
    initialCategory && initialCategory !== "all" ? [initialCategory.toLowerCase()] : [],
  );
  const [cols, setCols] = useState<string[]>([]);
  const [colorSel, setColorSel] = useState<string[]>([]);
  const [sizeSel, setSizeSel] = useState<string[]>([]);
  const [sort, setSort] = useState<SortKey>(isCollection ? "newest" : "featured");
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(!isCollection);

  const priceBounds = useMemo(() => {
    if (products.length === 0) return { min: 0, max: 0 };
    const prices = products.map((p) => p.price);
    const lo = Math.floor(Math.min(...prices) / 100) * 100;
    const hi = Math.ceil(Math.max(...prices) / 100) * 100;
    return { min: lo, max: Math.max(hi, lo + 100) };
  }, [products]);
  const [price, setPrice] = useState<[number, number] | null>(null);
  const priceRange = useMemo<[number, number]>(
    () => price ?? [priceBounds.min, priceBounds.max],
    [price, priceBounds],
  );
  const priceActive =
    price !== null && (price[0] > priceBounds.min || price[1] < priceBounds.max);

  // Only categories that actually contain products (empty ones like Tees /
  // Accessories are never listed); new categories appear once stocked.
  const stockedCategories = useMemo(() => categoriesWithProducts(products), [products]);
  const categories = useMemo(
    () => stockedCategories.map((c) => c.label),
    [stockedCategories],
  );
  const quickCategories = useMemo(
    () => [
      { key: "all", label: "All" },
      ...stockedCategories.map((c) => ({ key: c.slug, label: c.slug })),
    ],
    [stockedCategories],
  );
  const colorOptions = useMemo(() => {
    const map = new Map<string, { hex: string; count: number }>();
    for (const product of products) {
      for (const c of product.colors) {
        const entry = map.get(c.label);
        if (entry) entry.count += 1;
        else map.set(c.label, { hex: c.hex, count: 1 });
      }
    }
    return [...map.entries()].map(([label, v]) => ({ label, hex: v.hex, count: v.count }));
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
    if (cats.length) list = list.filter((p) => cats.some((c) => matchesCategory(p, c)));
    if (cols.length) {
      list = list.filter((p) => cols.some((slug) => collectionMembers[slug]?.includes(p.id)));
    }
    if (colorSel.length) {
      list = list.filter((p) =>
        p.colors.some((c) => colorSel.includes(c.label.toLowerCase())),
      );
    }
    if (sizeSel.length) list = list.filter((p) => p.sizes.some((s) => sizeSel.includes(s)));
    if (priceActive) {
      list = list.filter((p) => p.price >= priceRange[0] && p.price <= priceRange[1]);
    }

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
      default:
        list.sort((a, b) => Number(b.featured) - Number(a.featured));
        break;
    }
    return list;
  }, [cats, collectionMembers, colorSel, cols, initialQuery, priceActive, priceRange, products, sizeSel, sort]);

  // "Load more" resets whenever the filters change (keyed state, no effect needed).
  const filterKey = JSON.stringify([cats, cols, colorSel, sizeSel, sort, priceActive && priceRange]);
  const [page, setPage] = useState({ key: filterKey, count: pageSize });
  const visible = page.key === filterKey ? page.count : pageSize;
  const shown = filtered.slice(0, visible);

  const activeChips: { key: string; label: string; clear: () => void }[] = [
    ...cats.map((c) => ({
      key: `cat-${c}`,
      label: c,
      clear: () => setCats((v) => v.filter((x) => x !== c)),
    })),
    ...cols.map((slug) => ({
      key: `col-${slug}`,
      label: collections.find((c) => c.slug === slug)?.name ?? slug,
      clear: () => setCols((v) => v.filter((x) => x !== slug)),
    })),
    ...colorSel.map((c) => ({
      key: `color-${c}`,
      label: c,
      clear: () => setColorSel((v) => v.filter((x) => x !== c)),
    })),
    ...sizeSel.map((s) => ({
      key: `size-${s}`,
      label: s,
      clear: () => setSizeSel((v) => v.filter((x) => x !== s)),
    })),
    ...(priceActive
      ? [
          {
            key: "price",
            label: `EGP ${priceRange[0].toLocaleString("en-US")}–${priceRange[1].toLocaleString("en-US")}`,
            clear: () => setPrice(null),
          },
        ]
      : []),
  ];

  const clear = () => {
    setCats([]);
    setCols([]);
    setColorSel([]);
    setSizeSel([]);
    setPrice(null);
    setSort(isCollection ? "newest" : "featured");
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
    <div className="border-t border-line">
      <FilterBlock title="Category">
        {categories.length === 0 ? (
          <p className="text-sm text-fg-3">No categories yet.</p>
        ) : (
          <ul className="space-y-1">
            {categories.map((c) => (
              <li key={c}>
                <CheckRow
                  label={c}
                  count={products.filter((p) => p.category === c).length}
                  checked={cats.includes(c.toLowerCase())}
                  onChange={() => setCats((v) => toggle(v, c.toLowerCase()))}
                />
              </li>
            ))}
          </ul>
        )}
      </FilterBlock>

      {mode === "shop" && collections.length > 0 ? (
        <FilterBlock title="Collection">
          <ul className="space-y-1">
            {collections.map((c) => (
              <li key={c.slug}>
                <CheckRow
                  label={c.name}
                  count={collectionMembers[c.slug]?.length}
                  checked={cols.includes(c.slug)}
                  onChange={() => setCols((v) => toggle(v, c.slug))}
                />
              </li>
            ))}
          </ul>
        </FilterBlock>
      ) : null}

      <FilterBlock title="Size">
        <div className="grid grid-cols-3 gap-2">
          {sizeOptions.map((s) => {
            const on = sizeSel.includes(s);
            return (
              <button
                key={s}
                type="button"
                aria-pressed={on}
                onClick={() => setSizeSel((v) => toggle(v, s))}
                className={cn(
                  "min-h-11 border text-xs font-semibold uppercase tracking-[0.12em] transition-[box-shadow,background-color]",
                  on
                    ? "border-white bg-white text-black shadow-[var(--glow-btn)]"
                    : "border-line-strong text-fg-1 hover:shadow-[var(--glow-outline)]",
                )}
              >
                {s}
              </button>
            );
          })}
        </div>
      </FilterBlock>

      <FilterBlock title="Color">
        <ul className="space-y-1">
          {colorOptions.map((c) => {
            const on = colorSel.includes(c.label.toLowerCase());
            return (
              <li key={c.label}>
                <button
                  type="button"
                  aria-pressed={on}
                  onClick={() => setColorSel((v) => toggle(v, c.label.toLowerCase()))}
                  className="flex min-h-10 w-full items-center gap-3 text-start text-sm text-fg-2 hover:text-fg-1"
                >
                  <span
                    className={cn(
                      "size-5 rounded-full border",
                      on
                        ? "border-fg-1 shadow-[0_0_0_2px_#000,0_0_0_3px_#fff,var(--glow-sm)]"
                        : "border-line-strong",
                    )}
                    style={{ backgroundColor: colorSwatch(c.hex, c.label) }}
                  />
                  <span className={cn(on && "text-fg-1")}>
                    {c.label} <span className="text-fg-3">({c.count})</span>
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      </FilterBlock>

      {priceBounds.max > priceBounds.min ? (
        <FilterBlock title="Price (EGP)">
          <PriceRange
            min={priceBounds.min}
            max={priceBounds.max}
            value={priceRange}
            onChange={(next) => setPrice(next)}
          />
        </FilterBlock>
      ) : null}
    </div>
  );

  const sortControl = <SortMenu value={sort} onChange={setSort} />;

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
          <div className="absolute inset-0 bg-gradient-to-r from-ink-1000/60 via-ink-1000/10 to-transparent rtl:bg-gradient-to-l" />
          <div className="absolute inset-0 bg-gradient-to-t from-ink-1000/90 via-ink-1000/10 to-ink-1000/30" />
          <HeroEye placement="page" priority />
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
        <section className="relative overflow-hidden">
          <HeroEye placement="page" />
          <div className="relative z-10 mx-auto max-w-[var(--content-max)] px-[var(--gutter)] pb-6 pt-10 md:pb-8 md:pt-12">
            <Breadcrumbs items={crumb} />
            <h1 className="font-display nfr-display-m mt-6 text-glow">{heading}</h1>
            {description ? (
              <p className="mt-3 max-w-xl text-sm text-fg-3">{description}</p>
            ) : null}

            {mode === "shop" ? (
              <div className="mt-8 flex flex-wrap gap-2">
                {quickCategories.map(({ key, label }) => {
                  const active =
                    key === "all" ? cats.length === 0 : cats.length === 1 && cats[0] === key;
                  return (
                    <button
                      key={key}
                      type="button"
                      onClick={() => setCats(key === "all" ? [] : [key])}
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

      <section className="mx-auto max-w-[var(--content-max)] px-[var(--gutter)] pb-10 md:pb-12">
        {isCollection ? (
          <div className="mb-6 mt-8 flex items-center justify-between gap-4 border-y border-line">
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
            {sortControl}
          </div>
        ) : (
          <>
            {/* Desktop: one full-width toolbar row above sidebar + grid */}
            <div className="mb-8 hidden min-h-14 items-center justify-between gap-6 border-y border-line lg:flex">
              <div className="flex min-w-0 flex-wrap items-center gap-3 py-2">
                <button
                  type="button"
                  onClick={() => setSidebarOpen((v) => !v)}
                  aria-expanded={sidebarOpen}
                  className="flex min-h-10 items-center gap-3 pe-3 nfr-label text-fg-1 hover:text-fg-2"
                >
                  <Icon name="filter" size={16} />
                  {sidebarOpen ? "Hide filters" : "Show filters"}
                </button>
                <ActiveChips chips={activeChips} onClear={clear} />
              </div>
              <div className="flex shrink-0 items-center gap-2 nfr-label text-fg-3">
                <span>{filtered.length} products</span>
                <span aria-hidden>·</span>
                {sortControl}
              </div>
            </div>

            {/* Mobile: Filter / Sort pair */}
            <div className="mb-5 mt-6 lg:hidden">
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => setFiltersOpen(true)}
                  className="flex min-h-12 flex-1 items-center justify-center gap-2 border border-line-strong nfr-label text-fg-1"
                >
                  <Icon name="filter" size={16} />
                  Filter{activeChips.length ? ` (${activeChips.length})` : ""}
                </button>
                <div className="flex min-h-12 flex-1 items-center justify-center border border-line-strong px-3">
                  {sortControl}
                </div>
              </div>
              {activeChips.length ? (
                <div className="mt-4 flex flex-wrap items-center gap-2">
                  <ActiveChips chips={activeChips} onClear={clear} />
                  <span className="ms-auto nfr-label text-fg-3">{filtered.length} items</span>
                </div>
              ) : null}
            </div>
          </>
        )}

        {isCollection && activeChips.length > 0 ? (
          <div className="mb-5 flex flex-wrap items-center gap-2">
            <ActiveChips chips={activeChips} onClear={clear} />
          </div>
        ) : null}

        <div
          className={cn(
            "grid grid-cols-[minmax(0,1fr)] gap-10",
            sidebarOpen ? "lg:grid-cols-[260px_minmax(0,1fr)] lg:gap-12" : "lg:grid-cols-[minmax(0,1fr)]",
          )}
        >
          {sidebarOpen ? (
            <aside className="hidden lg:block" aria-label="Filters">
              {filterPanel}
            </aside>
          ) : null}

          <div className="min-w-0">
            {filtered.length === 0 ? (
              <EmptyState onClear={clear} />
            ) : (
              <>
                <div
                  className={cn(
                    "grid grid-cols-2 gap-4 md:gap-5",
                    mode === "collection" || !sidebarOpen ? "lg:grid-cols-4" : "lg:grid-cols-3",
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

                <div className="mt-12 flex flex-col items-center gap-4">
                  <p className="nfr-label text-fg-2">
                    Showing {shown.length} of {filtered.length}
                  </p>
                  <div className="h-0.5 w-full max-w-[168px] bg-line">
                    <div
                      className="h-0.5 bg-fg-1 shadow-[var(--glow-sm)] transition-[width] duration-[var(--dur-base)]"
                      style={{
                        width: `${Math.min(100, (shown.length / Math.max(filtered.length, 1)) * 100)}%`,
                      }}
                    />
                  </div>
                  {shown.length < filtered.length ? (
                    <Button
                      variant="secondary"
                      className="mt-2"
                      onClick={() => setPage({ key: filterKey, count: visible + pageSize })}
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
        <div className="fixed inset-0 z-[var(--z-drawer)] lg:hidden" role="dialog" aria-modal="true" aria-label="Filters">
          <button
            type="button"
            className="absolute inset-0 bg-black/70"
            aria-label="Close filters"
            onClick={() => setFiltersOpen(false)}
          />
          <div className="absolute inset-x-0 bottom-0 flex h-[72vh] flex-col border-t border-line-strong bg-ink-950 shadow-[0_-12px_40px_rgba(0,0,0,0.6)]">
            <div className="flex justify-center pt-3" aria-hidden>
              <span className="h-1 w-10 rounded-full bg-line-strong" />
            </div>
            <div className="flex items-center justify-between px-5 pb-2 pt-3">
              <p className="nfr-label text-fg-1">
                Filters{activeChips.length ? ` (${activeChips.length})` : ""}
              </p>
              <button
                type="button"
                onClick={() => setFiltersOpen(false)}
                className="flex h-11 w-11 items-center justify-center text-fg-1 focus-ring"
                aria-label="Close"
              >
                <Icon name="close" />
              </button>
            </div>
            <div className="min-h-0 flex-1 overflow-y-auto px-5">{filterPanel}</div>
            <div className="flex gap-3 border-t border-line p-5">
              <Button variant="secondary" className="flex-1 whitespace-nowrap px-3" onClick={clear}>
                Clear all
              </Button>
              <Button className="flex-1 whitespace-nowrap px-3" onClick={() => setFiltersOpen(false)}>
                Show {filtered.length} results
              </Button>
            </div>
          </div>
        </div>
      ) : null}
    </>
  );
}

function ActiveChips({
  chips,
  onClear,
}: {
  chips: { key: string; label: string; clear: () => void }[];
  onClear: () => void;
}) {
  if (chips.length === 0) return null;
  return (
    <>
      {chips.map((chip) => (
        <button
          key={chip.key}
          type="button"
          onClick={chip.clear}
          aria-label={`Remove ${chip.label}`}
          className="inline-flex min-h-8 items-center gap-2 border border-line-strong px-3 nfr-label text-fg-1 hover:shadow-[var(--glow-outline)]"
        >
          {chip.label}
          <Icon name="close" size={10} />
        </button>
      ))}
      <button
        type="button"
        onClick={onClear}
        className="nfr-label px-1 text-fg-2 underline underline-offset-4 hover:text-fg-1"
      >
        Clear all
      </button>
    </>
  );
}

function CheckRow({
  label,
  count,
  checked,
  onChange,
}: {
  label: string;
  count?: number;
  checked: boolean;
  onChange: () => void;
}) {
  return (
    <label className="flex min-h-10 cursor-pointer items-center gap-3 text-sm text-fg-2 hover:text-fg-1">
      <span className="relative flex size-4 shrink-0 items-center justify-center">
        <input
          type="checkbox"
          checked={checked}
          onChange={onChange}
          className="peer absolute inset-0 size-4 cursor-pointer appearance-none border border-line-strong bg-ink-1000 checked:border-fg-1 checked:shadow-[var(--glow-sm)] focus-visible:shadow-[var(--focus-ring)]"
        />
        <Icon
          name="check"
          size={12}
          className="pointer-events-none relative hidden text-fg-1 peer-checked:block"
        />
      </span>
      <span className={cn(checked && "text-fg-1")}>
        {label}
        {count !== undefined ? <span className="text-fg-3"> ({count})</span> : null}
      </span>
    </label>
  );
}

function PriceRange({
  min,
  max,
  value,
  onChange,
}: {
  min: number;
  max: number;
  value: [number, number];
  onChange: (v: [number, number]) => void;
}) {
  const [lo, hi] = value;
  const span = Math.max(max - min, 1);
  const left = ((lo - min) / span) * 100;
  const right = ((hi - min) / span) * 100;
  const clampLo = (n: number) => Math.min(Math.max(min, n), hi);
  const clampHi = (n: number) => Math.max(Math.min(max, n), lo);
  return (
    <div>
      <div className="relative h-6">
        <div className="absolute inset-x-0 top-1/2 h-0.5 -translate-y-1/2 bg-line-strong" />
        <div
          className="absolute top-1/2 h-0.5 -translate-y-1/2 bg-fg-1 shadow-[var(--glow-sm)]"
          style={{ left: `${left}%`, right: `${100 - right}%` }}
        />
        <input
          type="range"
          min={min}
          max={max}
          step={50}
          value={lo}
          onChange={(e) => onChange([clampLo(Number(e.target.value)), hi])}
          className="nfr-range"
          aria-label="Minimum price"
        />
        <input
          type="range"
          min={min}
          max={max}
          step={50}
          value={hi}
          onChange={(e) => onChange([lo, clampHi(Number(e.target.value))])}
          className="nfr-range"
          aria-label="Maximum price"
        />
      </div>
      <div className="mt-4 grid grid-cols-2 gap-2">
        <PriceField
          label="Minimum price"
          value={lo}
          onCommit={(n) => onChange([clampLo(n), hi])}
        />
        <PriceField
          label="Maximum price"
          value={hi}
          onCommit={(n) => onChange([lo, clampHi(n)])}
        />
      </div>
    </div>
  );
}

function PriceField({
  label,
  value,
  onCommit,
}: {
  label: string;
  value: number;
  onCommit: (n: number) => void;
}) {
  const [draft, setDraft] = useState<string | null>(null);
  const shownValue = draft ?? `EGP ${value.toLocaleString("en-US")}`;
  const commit = () => {
    if (draft === null) return;
    const n = Number(draft.replace(/[^\d]/g, ""));
    if (draft.trim() && !Number.isNaN(n)) onCommit(n);
    setDraft(null);
  };
  return (
    <input
      inputMode="numeric"
      value={shownValue}
      onFocus={() => setDraft(String(value))}
      onChange={(e) => setDraft(e.target.value.replace(/[^\d]/g, ""))}
      onBlur={commit}
      onKeyDown={(e) => {
        if (e.key === "Enter") (e.target as HTMLInputElement).blur();
      }}
      className="min-h-11 w-full min-w-0 border border-line-strong bg-ink-1000 px-3 text-sm text-fg-1 outline-none focus-visible:border-fg-1 focus-visible:shadow-[var(--focus-ring)]"
      aria-label={label}
    />
  );
}

function SortMenu({ value, onChange }: { value: SortKey; onChange: (v: SortKey) => void }) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const listId = useId();
  const current = SORT_OPTIONS.find((o) => o.value === value) ?? SORT_OPTIONS[0];

  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => {
      if (!ref.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={listId}
        onClick={() => setOpen((v) => !v)}
        className="flex min-h-11 items-center gap-2 nfr-label text-fg-3 hover:text-fg-1"
      >
        Sort <span className="text-fg-1">{current.label}</span>
        <Icon name="chevron-down" size={14} className="text-fg-1" />
      </button>
      {open ? (
        <ul
          id={listId}
          role="listbox"
          aria-label="Sort products"
          className="absolute end-0 top-full z-30 mt-1 w-56 border border-line-strong bg-ink-950 font-sans text-[13px] font-normal normal-case tracking-normal shadow-[var(--glow-outline)]"
        >
          {SORT_OPTIONS.map((o) => {
            const selected = o.value === value;
            return (
              <li key={o.value} role="option" aria-selected={selected}>
                <button
                  type="button"
                  onClick={() => {
                    onChange(o.value);
                    setOpen(false);
                  }}
                  className={cn(
                    "flex min-h-11 w-full items-center justify-between border-b border-line px-4 text-start text-[13px] last:border-b-0",
                    selected ? "text-fg-1" : "text-fg-2 hover:bg-ink-900 hover:text-fg-1",
                  )}
                >
                  {o.label}
                  {selected ? <Icon name="check" size={14} /> : null}
                </button>
              </li>
            );
          })}
        </ul>
      ) : null}
    </div>
  );
}

function FilterBlock({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  const [open, setOpen] = useState(true);
  const id = useId();
  return (
    <div className="border-b border-line py-5">
      <button
        type="button"
        aria-expanded={open}
        aria-controls={id}
        onClick={() => setOpen((v) => !v)}
        className="flex min-h-8 w-full items-center justify-between nfr-label text-fg-1"
      >
        {title}
        <Icon name={open ? "minus" : "plus"} size={14} />
      </button>
      {open ? (
        <div id={id} className="mt-4">
          {children}
        </div>
      ) : null}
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
        height={44}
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
