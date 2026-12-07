"use client";

import Image from "next/image";
import Link from "next/link";
import { useMemo, useState } from "react";
import { assets } from "@/data/assets";
import { formatPrice, type CollectionSummary, type Product } from "@/lib/catalog";
import { Button } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";
import { cn } from "@/lib/cn";

type SortKey = "featured" | "price-asc" | "price-desc" | "name";

export function ShopClient({
  products,
  collections = [],
  activeCollection = null,
}: {
  products: Product[];
  collections?: CollectionSummary[];
  activeCollection?: string | null;
}) {
  const [category, setCategory] = useState<string>("all");
  const [color, setColor] = useState<string>("all");
  const [size, setSize] = useState<string>("all");
  const [sort, setSort] = useState<SortKey>("featured");
  const [filtersOpen, setFiltersOpen] = useState(false);
  const categories = useMemo(
    () => [...new Set(products.map((product) => product.category).filter(Boolean))].sort(),
    [products],
  );
  const colorOptions = useMemo(
    () => [...new Set(products.flatMap((product) => product.colors.map((item) => item.label)))].sort(),
    [products],
  );
  const sizeOptions = useMemo(
    () => [...new Set(products.flatMap((product) => product.sizes))].sort(),
    [products],
  );

  const filtered = useMemo(() => {
    let list: Product[] = [...products];
    if (category !== "all") list = list.filter((p) => p.category === category);
    if (color !== "all") {
      list = list.filter((p) =>
        p.colors.some((c) => c.label.toLowerCase() === color.toLowerCase()),
      );
    }
    if (size !== "all") {
      list = list.filter((p) => p.sizes.includes(size));
    }
    switch (sort) {
      case "price-asc":
        list.sort((a, b) => a.price - b.price);
        break;
      case "price-desc":
        list.sort((a, b) => b.price - a.price);
        break;
      case "name":
        list.sort((a, b) => a.name.localeCompare(b.name));
        break;
      default:
        break;
    }
    return list;
  }, [category, color, products, size, sort]);

  const clear = () => {
    setCategory("all");
    setColor("all");
    setSize("all");
    setSort("featured");
  };

  const filterPanel = (
    <div className="space-y-8">
      <div>
        <p className="mb-3 text-[11px] uppercase tracking-[0.2em] text-gold">CATEGORY</p>
        <ul className="space-y-2">
          <li>
            <label className="flex min-h-11 cursor-pointer items-center gap-3 text-sm text-muted">
              <input
                type="radio"
                name="category"
                checked={category === "all"}
                onChange={() => setCategory("all")}
                className="accent-[#c5a369]"
              />
              All
            </label>
          </li>
          {categories.map((c) => (
              <li key={c}>
                <label className="flex min-h-11 cursor-pointer items-center gap-3 text-sm text-muted">
                  <input
                    type="radio"
                    name="category"
                    checked={category === c}
                    onChange={() => setCategory(c)}
                    className="accent-[#c5a369]"
                  />
                  {c}
                </label>
              </li>
            ))}
        </ul>
      </div>
      <div>
        <p className="mb-3 text-[11px] uppercase tracking-[0.2em] text-gold">COLOR</p>
        <ul className="space-y-2">
          <li>
            <label className="flex min-h-11 cursor-pointer items-center gap-3 text-sm text-muted">
              <input
                type="radio"
                name="color"
                checked={color === "all"}
                onChange={() => setColor("all")}
                className="accent-[#c5a369]"
              />
              All
            </label>
          </li>
          {colorOptions.map((c) => (
              <li key={c}>
                <label className="flex min-h-11 cursor-pointer items-center gap-3 text-sm text-muted">
                  <input
                    type="radio"
                    name="color"
                    checked={color === c}
                    onChange={() => setColor(c)}
                    className="accent-[#c5a369]"
                  />
                  {c}
                </label>
              </li>
            ))}
        </ul>
      </div>
      <div>
        <p className="mb-3 text-[11px] uppercase tracking-[0.2em] text-gold">SIZE</p>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setSize("all")}
            className={cn(
              "min-h-11 min-w-11 border px-3 text-xs uppercase tracking-wider",
              size === "all" ? "border-gold-light text-gold-light" : "border-border text-muted",
            )}
          >
            All
          </button>
          {sizeOptions.map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => setSize(s)}
              className={cn(
                "min-h-11 min-w-11 border px-3 text-xs uppercase tracking-wider",
                size === s ? "border-gold-light text-gold-light" : "border-border text-muted",
              )}
            >
              {s}
            </button>
          ))}
        </div>
      </div>
      <button
        type="button"
        onClick={clear}
        className="text-xs uppercase tracking-[0.14em] text-gold hover:text-gold-light"
      >
        Clear filters
      </button>
    </div>
  );

  return (
    <>
      <section className="relative overflow-hidden border-b border-border">
        <div className="relative mx-auto grid min-h-[240px] max-w-[1600px] lg:grid-cols-[0.9fr_1.2fr]">
          <div className="relative z-10 flex flex-col justify-center bg-background px-5 py-12 lg:px-16">
            <p className="text-[11px] uppercase tracking-[0.2em] text-gold">
              SHOP / COLLECTIONS
            </p>
            <h1 className="mt-3 font-display text-[42px] leading-none text-gold md:text-[56px]">
              THE NEW DROP
            </h1>
            <p className="mt-5 max-w-md font-editorial text-base italic leading-relaxed text-[#d8cfc0]">
              Streetwear inspired by Kemet — modern essentials that carry history,
              purpose, and presence.
            </p>
            <Button href="#collection" className="mt-8 w-fit">
              SHOP THE COLLECTION
              <Icon name="arrow-right" size={16} />
            </Button>
          </div>
          <div className="relative min-h-[220px] lg:min-h-[280px]">
            <Image
              src={assets.shop.heroFull.src}
              alt={assets.shop.heroFull.alt}
              fill
              priority
              quality={92}
              className="object-cover object-[70%_center]"
              sizes="(max-width:1024px) 100vw, 55vw"
            />
            <div className="pointer-events-none absolute inset-y-0 left-0 w-16 bg-gradient-to-r from-background to-transparent" />
          </div>
        </div>
      </section>

      {collections.length > 0 ? (
        <div className="mx-auto flex max-w-[1440px] gap-2 overflow-x-auto px-5 py-4 lg:px-8">
          <Link
            href="/collections"
            className={cn(
              "shrink-0 border px-3 py-2 text-[11px] uppercase tracking-[0.12em]",
              !activeCollection ? "border-gold text-gold" : "border-border text-muted",
            )}
          >
            All
          </Link>
          {collections.map((collection) => (
            <Link
              key={collection.slug}
              href={`/collections?collection=${encodeURIComponent(collection.slug)}`}
              className={cn(
                "shrink-0 border px-3 py-2 text-[11px] uppercase tracking-[0.12em]",
                activeCollection === collection.slug ? "border-gold text-gold" : "border-border text-muted",
              )}
            >
              {collection.name}
            </Link>
          ))}
        </div>
      ) : null}

      <section id="collection" className="mx-auto max-w-[1440px] px-5 py-10 lg:px-8">
        <div className="mb-6 flex items-center justify-between gap-4 lg:hidden">
          <button
            type="button"
            onClick={() => setFiltersOpen(true)}
            className="inline-flex min-h-11 items-center gap-2 border border-border px-4 text-xs uppercase tracking-[0.14em] text-gold"
          >
            <Icon name="filter" size={16} />
            Refine
          </button>
          <select
            value={sort}
            onChange={(e) => setSort(e.target.value as SortKey)}
            className="min-h-11 border border-border bg-surface px-3 text-xs uppercase tracking-wider text-gold"
            aria-label="Sort products"
          >
            <option value="featured">Sort: Featured</option>
            <option value="price-asc">Price ↑</option>
            <option value="price-desc">Price ↓</option>
            <option value="name">Name</option>
          </select>
        </div>

        <div className="mb-6 flex gap-2 overflow-x-auto pb-2 lg:hidden">
          <Chip active={category === "all"} onClick={() => setCategory("all")}>
            All
          </Chip>
          {categories.map((c) => (
              <Chip key={c} active={category === c} onClick={() => setCategory(c)}>
                {c}
              </Chip>
            ))}
        </div>

        <div className="grid gap-10 lg:grid-cols-[240px_1fr]">
          <aside className="hidden lg:block">
            <p className="mb-6 font-display text-2xl text-gold">REFINE</p>
            {filterPanel}
            <div className="relative mt-10 aspect-square opacity-80">
              <Image
                src={assets.shop.wingDecoration.src}
                alt=""
                fill
                className="object-contain"
                sizes="240px"
              />
            </div>
          </aside>

          <div>
            <div className="mb-6 hidden items-center justify-between border-b border-border pb-4 lg:flex">
              <p className="text-sm text-muted">{filtered.length} products</p>
              <select
                value={sort}
                onChange={(e) => setSort(e.target.value as SortKey)}
                className="min-h-11 border border-border bg-surface px-3 text-xs uppercase tracking-wider text-gold"
                aria-label="Sort products"
              >
                <option value="featured">Sort: Featured</option>
                <option value="price-asc">Price: Low to High</option>
                <option value="price-desc">Price: High to Low</option>
                <option value="name">Name</option>
              </select>
            </div>

            {filtered.length === 0 ? (
              <div className="border border-border px-6 py-16 text-center">
                <p className="text-muted">No products match these filters.</p>
                <button
                  type="button"
                  onClick={clear}
                  className="mt-4 text-xs uppercase tracking-[0.14em] text-gold"
                >
                  Clear filters
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-3 md:gap-5 lg:grid-cols-4">
                {filtered.map((product) => {
                  const card = product.cardImage ?? product.images[0];
                  return (
                  <Link
                    key={product.id}
                    href={`/product/${product.slug}`}
                    className="group border border-border/70 bg-surface transition-colors hover:border-gold"
                  >
                    <div className="relative aspect-[1/1.42] overflow-hidden bg-surface-raised">
                      <Image
                        src={card.src}
                        alt={card.alt}
                        fill
                        className="object-cover transition-transform duration-300 group-hover:scale-[1.02]"
                        sizes="(max-width:1024px) 50vw, 22vw"
                      />
                      {product.badge ? (
                        <span className="absolute left-2 top-2 border border-gold bg-background/80 px-2 py-1 text-[10px] uppercase tracking-wider text-gold">
                          {product.badge}
                        </span>
                      ) : null}
                    </div>
                    <div className="flex items-start justify-between gap-2 p-3">
                      <div>
                        <p className="font-display text-sm leading-snug text-foreground md:text-base">
                          {product.name}
                        </p>
                        <p className="mt-1 text-xs text-muted md:text-sm">
                          {formatPrice(product.price, product.currency)}
                        </p>
                      </div>
                      <Icon name="arrow-right" size={14} className="mt-1 text-gold" />
                    </div>
                  </Link>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </section>

      <section className="relative overflow-hidden border-t border-border">
        <div className="relative mx-auto grid min-h-[220px] max-w-[1600px] lg:grid-cols-2">
          <div className="relative z-10 flex flex-col justify-center bg-background px-5 py-12 lg:px-16">
            <p className="text-[11px] uppercase tracking-[0.2em] text-gold">
              FEATURED COLLECTION
            </p>
            <h2 className="mt-3 font-display text-[36px] text-gold md:text-[44px]">
              KEMET ESSENTIALS
            </h2>
            <p className="mt-4 max-w-md font-editorial text-base italic text-[#d8cfc0]">
              A core collection of elevated streetwear, rooted in the spirit and
              legacy of Kemet.
            </p>
            <Button href="/collections" className="mt-8 w-fit">
              EXPLORE THE COLLECTION
              <Icon name="arrow-right" size={16} />
            </Button>
          </div>
          <div className="relative min-h-[200px]">
            <Image
              src={assets.shop.pyramidBanner.src}
              alt={assets.shop.pyramidBanner.alt}
              fill
              className="object-cover object-center"
              sizes="(max-width:1024px) 100vw, 50vw"
            />
            <div className="absolute inset-y-0 left-0 w-24 bg-gradient-to-r from-background to-transparent" />
          </div>
        </div>
      </section>

      {filtersOpen ? (
        <div className="fixed inset-0 z-[75] lg:hidden">
          <button
            type="button"
            className="absolute inset-0 bg-black/70"
            aria-label="Close filters"
            onClick={() => setFiltersOpen(false)}
          />
          <div className="absolute bottom-0 left-0 right-0 max-h-[85vh] overflow-y-auto border-t border-border bg-surface p-6">
            <div className="mb-6 flex items-center justify-between">
              <p className="font-display text-2xl text-gold">REFINE</p>
              <button
                type="button"
                onClick={() => setFiltersOpen(false)}
                className="flex h-11 w-11 items-center justify-center text-gold"
                aria-label="Close"
              >
                <Icon name="close" />
              </button>
            </div>
            {filterPanel}
            <Button className="mt-8 w-full" onClick={() => setFiltersOpen(false)}>
              SHOW {filtered.length} RESULTS
            </Button>
          </div>
        </div>
      ) : null}
    </>
  );
}

function Chip({
  children,
  active,
  onClick,
}: {
  children: React.ReactNode;
  active?: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "shrink-0 border px-4 py-2 text-[11px] uppercase tracking-[0.14em]",
        active ? "border-gold text-gold" : "border-border text-muted",
      )}
    >
      {children}
    </button>
  );
}
