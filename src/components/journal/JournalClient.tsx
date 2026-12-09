"use client";

import Image from "next/image";
import Link from "next/link";
import { useMemo, useState } from "react";
import type { JournalArticle } from "@/lib/catalog";
import { Button } from "@/components/ui/Button";
import { ContentHero } from "@/components/content/ContentHero";
import { cn } from "@/lib/cn";

const PAGE = 6;

export function JournalClient({ articles }: { articles: JournalArticle[] }) {
  const filters = ["ALL", ...new Set(articles.map((a) => a.category))];
  const [filter, setFilter] = useState("ALL");
  const [visible, setVisible] = useState(PAGE);

  const filtered = useMemo(
    () => articles.filter((a) => filter === "ALL" || a.category === filter),
    [articles, filter],
  );

  const featured = articles.find((a) => a.featured) ?? articles[0];
  const latest = filtered.filter((a) => a.slug !== featured?.slug);
  const shown = latest.slice(0, visible);

  return (
    <>
      <ContentHero
        title="The journal"
        eyebrow="Culture · Drops · Discipline"
      />

      <div className="mx-auto max-w-[var(--content-max)] px-[var(--gutter)] pb-20">
        <div className="mt-8 flex gap-2 overflow-x-auto pb-1">
          {filters.map((f) => (
            <button
              key={f}
              type="button"
              onClick={() => {
                setFilter(f);
                setVisible(PAGE);
              }}
              className={cn(
                "nfr-label shrink-0 border px-4 py-2",
                filter === f
                  ? "border-white bg-white text-black"
                  : "border-line-strong text-fg-2 hover:text-fg-1",
              )}
            >
              {f}
            </button>
          ))}
        </div>

        {featured ? (
          <article className="mt-10 grid gap-8 border border-line lg:grid-cols-2">
            <Link
              href={`/journal/${featured.slug}`}
              className="relative aspect-[4/3] overflow-hidden bg-ink-900 lg:aspect-auto lg:min-h-[420px]"
            >
              <Image
                src={featured.image.src}
                alt={featured.image.alt}
                fill
                priority
                className="object-cover grayscale"
                sizes="(max-width:1024px) 100vw, 50vw"
              />
            </Link>
            <div className="flex flex-col justify-center p-6 md:p-10">
              <p className="nfr-label text-fg-3">
                Featured · {featured.category} · 6 min read
              </p>
              <h2 className="font-display nfr-display-s mt-4 text-glow">
                <Link href={`/journal/${featured.slug}`}>{featured.title}</Link>
              </h2>
              {featured.summary ? (
                <p className="mt-4 max-w-md text-sm leading-relaxed text-fg-2">
                  {featured.summary}
                </p>
              ) : null}
              <Link
                href={`/journal/${featured.slug}`}
                className="mt-6 nfr-label text-fg-1 underline underline-offset-4"
              >
                Read article →
              </Link>
            </div>
          </article>
        ) : null}

        <div className="mt-14 flex items-center gap-4">
          <h2 className="nfr-label shrink-0 text-fg-1">Latest</h2>
          <div className="h-px flex-1 bg-line" />
        </div>

        <div className="mt-8 grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
          {shown.map((article) => (
            <article key={article.slug}>
              <Link
                href={`/journal/${article.slug}`}
                className="relative block aspect-[4/3] overflow-hidden border border-line bg-ink-900"
              >
                <Image
                  src={article.image.src}
                  alt={article.image.alt}
                  fill
                  className="object-cover grayscale transition-transform duration-[var(--dur-base)] group-hover:scale-[1.03]"
                  sizes="(max-width:768px) 100vw, 33vw"
                />
              </Link>
              <p className="nfr-label mt-4 text-fg-3">
                {article.category} · {article.dateLabel} · 4 min
              </p>
              <h3 className="mt-2 font-display text-[22px] leading-tight text-fg-1">
                <Link href={`/journal/${article.slug}`}>{article.title}</Link>
              </h3>
            </article>
          ))}
        </div>

        {filtered.length === 0 ? (
          <p className="mt-10 border border-line p-8 text-sm text-fg-3">
            No stories in this category yet.
          </p>
        ) : null}

        {latest.length > visible ? (
          <div className="mt-12 text-center">
            <p className="nfr-label text-fg-3">
              Showing {Math.min(visible + (featured ? 1 : 0), articles.length)} of{" "}
              {articles.length}
            </p>
            <div className="mx-auto mt-3 h-px max-w-xs bg-line">
              <div
                className="h-px bg-fg-1"
                style={{
                  width: `${Math.min(100, ((visible + 1) / Math.max(articles.length, 1)) * 100)}%`,
                }}
              />
            </div>
            <Button
              variant="secondary"
              className="mt-6"
              onClick={() => setVisible((v) => v + PAGE)}
            >
              Load more
            </Button>
          </div>
        ) : null}
      </div>
    </>
  );
}
