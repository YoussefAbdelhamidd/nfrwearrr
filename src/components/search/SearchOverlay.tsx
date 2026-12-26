"use client";

import Image from "next/image";
import { cn } from "@/lib/cn";
import { CUTOUT_BACKDROP_CLASS, CUTOUT_IMAGE_CLASS, getProductCardVisual } from "@/lib/product-thumbnails";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { searchCatalog } from "@/app/actions/catalog";
import { formatPrice, type Product } from "@/lib/catalog";
import { BrandMark } from "@/components/ui/BrandMark";
import { Icon } from "@/components/ui/Icon";
import { useCart } from "@/components/cart/CartProvider";
import { SearchResultsSkeleton } from "@/components/ui/Skeletons";

const TRENDING = ["SHADOW COMBAT", "HOODIES", "SWEATPANTS", "BLACK"] as const;
const RECENT_KEY = "nfr-recent-searches";

function readRecent(): string[] {
  try {
    const raw = localStorage.getItem(RECENT_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as unknown;
    return Array.isArray(parsed)
      ? parsed.filter((x): x is string => typeof x === "string").slice(0, 6)
      : [];
  } catch {
    return [];
  }
}

function writeRecent(next: string[]) {
  localStorage.setItem(RECENT_KEY, JSON.stringify(next.slice(0, 6)));
}

export function SearchOverlay() {
  const { searchOpen, closeSearch } = useCart();
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<Product[]>([]);
  const [recent, setRecent] = useState<string[]>([]);
  const [status, setStatus] = useState<"idle" | "loading" | "error">("idle");
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!searchOpen) return;
    setRecent(readRecent());
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    inputRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setQuery("");
        setResults([]);
        closeSearch();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener("keydown", onKey);
    };
  }, [searchOpen, closeSearch]);

  useEffect(() => {
    const q = query.trim();
    if (!q) {
      setResults([]);
      setStatus("idle");
      return;
    }
    let cancelled = false;
    const timer = window.setTimeout(() => {
      setStatus("loading");
      void searchCatalog(q).then(
        (items) => {
          if (cancelled) return;
          setResults(items);
          setStatus("idle");
        },
        () => {
          if (!cancelled) setStatus("error");
        },
      );
    }, 250);
    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [query]);

  if (!searchOpen) return null;

  function handleClose() {
    setQuery("");
    setResults([]);
    closeSearch();
  }

  function remember(q: string) {
    const next = [q, ...readRecent().filter((x) => x.toLowerCase() !== q.toLowerCase())];
    writeRecent(next);
    setRecent(next);
  }

  function runSuggestion(value: string) {
    setQuery(value);
    remember(value);
  }

  const trimmed = query.trim();
  const preview = results.slice(0, 4);

  return (
    <div
      className="fixed inset-0 z-[var(--z-modal)] overflow-y-auto bg-ink-1000"
      role="dialog"
      aria-modal="true"
      aria-label="Search"
    >
      <div className="relative z-10 mx-auto max-w-[var(--content-max)] px-[var(--gutter)] pb-16 pt-6">
        <div className="flex items-center gap-4 border-b border-line pb-4 md:gap-8">
          <div className="hidden md:block">
            <BrandMark height={48} href={null} />
          </div>

          <div className="flex min-w-0 flex-1 items-center gap-3">
            <Icon name="search" className="shrink-0 text-fg-1" />
            <input
              ref={inputRef}
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && trimmed) remember(trimmed);
              }}
              placeholder="Search NFR"
              className="w-full bg-transparent font-display text-[28px] leading-none text-fg-1 outline-none placeholder:text-fg-disabled md:text-[40px]"
              aria-label="Search products"
            />
          </div>

          <button
            type="button"
            onClick={handleClose}
            className="flex items-center gap-2 nfr-label text-fg-2 transition-colors hover:text-fg-1 focus-ring"
            aria-label="Close search"
          >
            <span className="hidden sm:inline">Esc</span>
            <Icon name="close" />
          </button>
        </div>

        <div className="mt-10 grid gap-10 lg:grid-cols-[240px_1fr] lg:gap-14">
          <aside className="space-y-8">
            <div>
              <p className="nfr-label text-fg-3">Recent searches</p>
              {recent.length === 0 ? (
                <p className="mt-3 text-sm text-fg-disabled">No recent searches.</p>
              ) : (
                <ul className="mt-3 space-y-2">
                  {recent.map((item) => (
                    <li key={item} className="flex items-center justify-between gap-3">
                      <button
                        type="button"
                        className="text-start text-sm text-fg-1 hover:text-fg-2"
                        onClick={() => runSuggestion(item)}
                      >
                        {item}
                      </button>
                      <button
                        type="button"
                        className="text-fg-3 hover:text-fg-1"
                        aria-label={`Remove ${item}`}
                        onClick={() => {
                          const next = recent.filter((x) => x !== item);
                          writeRecent(next);
                          setRecent(next);
                        }}
                      >
                        <Icon name="close" size={14} />
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            <div>
              <p className="nfr-label text-fg-3">Trending</p>
              <div className="mt-3 flex flex-wrap gap-2">
                {TRENDING.map((tag) => (
                  <button
                    key={tag}
                    type="button"
                    onClick={() => runSuggestion(tag)}
                    className="border border-line-strong px-3 py-2 nfr-label text-fg-1 transition-[box-shadow] hover:shadow-[var(--glow-outline)]"
                  >
                    {tag}
                  </button>
                ))}
              </div>
            </div>
          </aside>

          <div>
            {!trimmed ? (
              <p className="text-sm text-fg-3">Start typing to search the drop.</p>
            ) : status === "loading" ? (
              <SearchResultsSkeleton />
            ) : status === "error" ? (
              <p className="text-sm text-fg-1">Search is unavailable right now.</p>
            ) : results.length === 0 ? (
              <p className="text-sm text-fg-3">No results for “{trimmed}”.</p>
            ) : (
              <>
                <div className="mb-6 flex flex-wrap items-end justify-between gap-3 border-b border-line pb-4">
                  <p className="nfr-label text-fg-1">Products ({results.length})</p>
                  <Link
                    href={`/search?q=${encodeURIComponent(trimmed)}`}
                    onClick={() => {
                      remember(trimmed);
                      handleClose();
                    }}
                    className="nfr-label text-fg-2 transition-colors hover:text-fg-1"
                  >
                    View all {results.length} results for ‘{trimmed}’ →
                  </Link>
                </div>
                <ul className="grid grid-cols-2 gap-4 md:grid-cols-4 md:gap-5">
                  {preview.map((product) => {
                    const visual = getProductCardVisual(product);
                    const cutout = visual?.cutout ?? false;
                    return (
                      <li key={product.id}>
                        <Link
                          href={`/product/${product.slug}`}
                          onClick={() => {
                            remember(trimmed);
                            handleClose();
                          }}
                          className="group block"
                        >
                          <div className={cn("relative aspect-[3/4] overflow-hidden border border-line/60", cutout ? CUTOUT_BACKDROP_CLASS : "bg-white/[0.02]")}>
                            {visual ? <Image
                              src={visual.src}
                              alt={visual.alt}
                              fill
                              className={cutout ? CUTOUT_IMAGE_CLASS : "object-cover transition-transform duration-[var(--dur-base)] group-hover:scale-[1.03]"}
                              sizes="200px"
                            /> : null}
                            <span className="absolute end-3 top-3 text-fg-1 opacity-70">
                              <Icon name="heart" size={16} />
                            </span>
                          </div>
                          <p className="mt-3 text-[12px] font-semibold uppercase tracking-[0.08em] text-fg-1" data-no-translate>
                            {product.name}
                          </p>
                          <p className="mt-1 text-sm text-fg-2">
                            {formatPrice(product.price, product.currency)}
                          </p>
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              </>
            )}
          </div>
        </div>
      </div>

    </div>
  );
}
