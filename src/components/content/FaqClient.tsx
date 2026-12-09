"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import type { FaqCategory, FaqItem } from "@/data/faq";
import { Accordion } from "@/components/ui/Accordion";
import { Button } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";
import { cn } from "@/lib/cn";

export function FaqClient({
  categories,
  items: allItems,
}: {
  categories: { id: FaqCategory; label: string }[];
  items: FaqItem[];
}) {
  const [category, setCategory] = useState<FaqCategory>(categories[0]?.id ?? "orders");
  const [query, setQuery] = useState("");

  const items = useMemo(() => {
    const q = query.trim().toLowerCase();
    return allItems
      .filter((item) => {
        const byCat = !q && item.category === category;
        const byQuery =
          q &&
          (item.question.toLowerCase().includes(q) ||
            item.answer.toLowerCase().includes(q));
        return q ? byQuery : byCat;
      })
      .map((item) => ({
        id: item.id,
        title: item.question,
        content: item.answer,
      }));
  }, [allItems, category, query]);

  return (
    <div className="mx-auto max-w-[var(--content-max)] px-[var(--gutter)] pb-20">
      <div className="relative mt-8">
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search questions"
          className="min-h-12 w-full border border-line-strong bg-ink-1000 py-3 pl-4 pr-12 text-[14px] text-fg-1 placeholder:text-fg-disabled focus-visible:outline-none focus-visible:shadow-[var(--focus-ring)]"
          aria-label="Search questions"
        />
        <span className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-fg-3">
          <Icon name="search" size={16} />
        </span>
      </div>

      <div className="mt-10 grid gap-10 lg:grid-cols-[200px_minmax(0,1fr)] lg:gap-14">
        <nav aria-label="FAQ categories" className="flex gap-2 overflow-x-auto lg:flex-col lg:gap-1">
          {categories.map((c) => {
            const active = !query && category === c.id;
            return (
              <button
                key={c.id}
                type="button"
                onClick={() => {
                  setCategory(c.id);
                  setQuery("");
                }}
                className={cn(
                  "nfr-label shrink-0 px-3 py-2.5 text-left text-fg-3 transition-colors hover:text-fg-1",
                  active && "border-l-2 border-fg-1 text-fg-1 lg:pl-[10px]",
                )}
              >
                {c.label}
              </button>
            );
          })}
        </nav>

        <div>
          {items.length ? (
            <Accordion items={items} />
          ) : (
            <p className="border border-line p-8 text-sm text-fg-3">No matching questions.</p>
          )}

          <div className="mt-10 flex flex-col items-start justify-between gap-4 border border-line p-5 sm:flex-row sm:items-center">
            <div>
              <p className="nfr-label text-fg-1">Still need help?</p>
              <p className="mt-2 text-sm text-fg-3">Our team replies within 24 hours.</p>
            </div>
            <Button href="/contact" variant="secondary">
              Contact us →
            </Button>
          </div>
          <p className="mt-4 text-[12px] text-fg-3">
            Or browse{" "}
            <Link href="/shipping" className="underline underline-offset-4">
              Shipping & returns
            </Link>{" "}
            and the{" "}
            <Link href="/size-guide" className="underline underline-offset-4">
              Size guide
            </Link>
            .
          </p>
        </div>
      </div>
    </div>
  );
}
