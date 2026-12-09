"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { searchCatalog } from "@/app/actions/catalog";
import { formatPrice, type Product } from "@/lib/catalog";
import { Icon } from "@/components/ui/Icon";
import { useCart } from "@/components/cart/CartProvider";

export function SearchOverlay() {
  const { searchOpen, closeSearch } = useCart();
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<Product[]>([]);
  const [status, setStatus] = useState<"idle" | "loading" | "error">("idle");
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!searchOpen) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    inputRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setQuery("");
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
    if (!q) return;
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

  const handleClose = () => {
    setQuery("");
    closeSearch();
  };

  return (
    <div className="fixed inset-0 z-[85]" role="dialog" aria-modal="true" aria-label="Search">
      <button type="button" className="absolute inset-0 bg-black/80" aria-label="Close search" onClick={handleClose} />
      <div className="relative mx-auto mt-16 w-[min(720px,92vw)] border border-border bg-background p-6 md:p-8">
        <div className="mb-6 flex items-center gap-3 border-b border-border pb-4">
          <Icon name="search" className="text-gold" />
          <input
            ref={inputRef}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search NFR…"
            className="w-full bg-transparent text-lg text-foreground outline-none placeholder:text-muted"
            aria-label="Search products"
          />
          <button type="button" onClick={handleClose} className="flex h-11 w-11 items-center justify-center text-gold" aria-label="Close">
            <Icon name="close" />
          </button>
        </div>

        {!query.trim() ? (
          <p className="text-sm text-muted">Type to search the catalog.</p>
        ) : status === "loading" ? (
          <p className="text-sm text-muted">Searching…</p>
        ) : status === "error" ? (
          <p className="text-sm text-error">Search is unavailable right now.</p>
        ) : results.length === 0 ? (
          <p className="text-sm text-muted">No results for “{query}”.</p>
        ) : (
          <ul className="max-h-[60vh] space-y-3 overflow-y-auto">
            {results.map((product) => (
              <li key={product.id}>
                <Link
                  href={`/product/${product.slug}`}
                  onClick={closeSearch}
                  className="flex items-center gap-4 border border-transparent p-2 transition-colors hover:border-border hover:bg-surface"
                >
                  <div className="relative h-16 w-14 bg-surface-raised">
                    <Image src={product.images[0].src} alt={product.images[0].alt} fill className="object-cover" sizes="56px" />
                  </div>
                  <div>
                    <p className="font-display text-lg text-gold">{product.name}</p>
                    <p className="text-sm text-muted">{formatPrice(product.price, product.currency)}</p>
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
