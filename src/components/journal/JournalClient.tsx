"use client";

import Image from "next/image";
import Link from "next/link";
import { useMemo, useState } from "react";
import { assets } from "@/data/assets";
import type { JournalArticle } from "@/lib/catalog";
import { Button } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";
import { cn } from "@/lib/cn";

export function JournalClient({ articles }: { articles: JournalArticle[] }) {
  const journalFilters = ["ALL", ...new Set(articles.map((article) => article.category))];
  const [filter, setFilter] = useState("ALL");
  const [query, setQuery] = useState("");

  const filtered = useMemo(() => {
    return articles.filter((a) => {
      const byFilter = filter === "ALL" || a.category === filter;
      const q = query.trim().toLowerCase();
      const byQuery =
        !q ||
        a.title.toLowerCase().includes(q) ||
        a.summary.toLowerCase().includes(q);
      return byFilter && byQuery;
    });
  }, [articles, filter, query]);

  const featured = articles.find((a) => a.featured) ?? articles[0];
  const large = filtered.find((a) => a.span === "large") ?? filtered[0];
  const rest = filtered.filter((a) => a.slug !== large?.slug);

  return (
    <>
      <section className="relative overflow-hidden border-b border-border">
        {/* Desktop — clean center art + live HTML panels (no baked text) */}
        <div className="mx-auto hidden max-w-[1600px] grid-cols-[0.9fr_1.15fr_0.85fr] gap-0 lg:grid">
          <div className="flex flex-col justify-center bg-background px-12 py-14">
            <p className="text-[11px] uppercase tracking-[0.2em] text-gold">
              NFR JOURNAL
            </p>
            <h1 className="mt-3 font-display text-[48px] leading-none text-gold">
              STORIES OF KEMET
            </h1>
            <p className="mt-5 max-w-sm font-editorial text-base italic leading-relaxed text-[#d8cfc0]">
              A journal at the intersection of heritage, fashion, culture, and
              creative expression.
            </p>
            <Button href="#stories" className="mt-8 w-fit">
              EXPLORE THE JOURNAL
              <Icon name="arrow-right" size={16} />
            </Button>
          </div>
          <div className="relative min-h-[340px]">
            <Image
              src={assets.journal.heroCenter.src}
              alt={assets.journal.heroCenter.alt}
              fill
              priority
              quality={92}
              className="object-cover object-center"
              sizes="40vw"
            />
          </div>
          <div className="flex flex-col justify-center border border-border bg-surface p-8">
            <p className="text-[11px] uppercase tracking-[0.2em] text-gold">
              FEATURED STORY
            </p>
            <h2 className="mt-3 font-display text-[28px] text-gold">
              KEMET REIMAGINED
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-muted">
              A new chapter in heritage streetwear—where ancient identity meets
              modern motion.
            </p>
            <p className="mt-4 text-[11px] uppercase tracking-[0.14em] text-gold-dark">
              LOOKBOOK · COLLECTION · 8 MIN READ
            </p>
            <Link
              href={featured ? `/journal/${featured.slug}` : "/journal"}
              className="mt-6 inline-flex items-center gap-2 text-[12px] uppercase tracking-[0.14em] text-gold hover:text-gold-light"
            >
              READ THE STORY
              <Icon name="arrow-right" size={14} />
            </Link>
          </div>
        </div>

        <div className="relative px-5 py-12 text-center lg:hidden">
          <div className="absolute inset-0">
            <Image
              src={assets.journal.heroCenter.src}
              alt=""
              fill
              className="object-cover opacity-35"
              sizes="100vw"
            />
            <div className="absolute inset-0 bg-background/75" />
          </div>
          <div className="relative z-10">
            <p className="text-[11px] uppercase tracking-[0.2em] text-gold">JOURNAL</p>
            <h1 className="mt-3 font-display text-[38px] text-gold">STORIES OF KEMET</h1>
            <p className="mt-4 text-sm text-muted">
              Culture, design and the ideas behind NFR.
            </p>
          </div>
        </div>
      </section>

      <div
        id="stories"
        className="mx-auto flex max-w-[1440px] flex-col gap-4 border-b border-border px-5 py-5 lg:flex-row lg:items-center lg:px-8"
      >
        <p className="shrink-0 text-[11px] uppercase tracking-[0.18em] text-gold">
          BROWSE STORIES
        </p>
        <div className="flex gap-2 overflow-x-auto pb-1">
          {journalFilters.map((f) => (
            <button
              key={f}
              type="button"
              onClick={() => setFilter(f)}
              className={cn(
                "shrink-0 border px-3 py-2 text-[11px] uppercase tracking-[0.12em]",
                filter === f
                  ? "border-gold text-gold"
                  : "border-border text-muted hover:border-gold/60",
              )}
            >
              {f}
            </button>
          ))}
        </div>
        <label className="relative ml-auto w-full max-w-xs">
          <span className="sr-only">Search journal</span>
          <Icon
            name="search"
            size={16}
            className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-gold"
          />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="SEARCH JOURNAL"
            className="min-h-11 w-full border border-border bg-surface py-2 pl-10 pr-3 text-[11px] uppercase tracking-[0.12em] text-foreground outline-none placeholder:text-muted focus:border-gold"
          />
        </label>
      </div>

      <section className="mx-auto max-w-[1440px] px-5 py-10 lg:px-8">
        {filtered.length === 0 ? (
          <p className="py-16 text-center text-muted">No stories match your filters.</p>
        ) : (
          <>
            <div className="hidden gap-5 lg:grid lg:grid-cols-12">
              {large ? (
                <ArticleCard
                  href={`/journal/${large.slug}`}
                  title={large.title}
                  summary={large.summary}
                  meta={large.dateLabel}
                  image={large.image}
                  className="col-span-5 row-span-2 min-h-[520px]"
                  large
                />
              ) : null}
              {rest.map((article, i) => (
                <ArticleCard
                  key={article.slug}
                  href={`/journal/${article.slug}`}
                  title={article.title}
                  summary={article.summary}
                  meta={article.dateLabel}
                  image={article.image}
                  className={
                    article.span === "wide" || i < 2
                      ? "col-span-4 min-h-[240px]"
                      : "col-span-3 min-h-[240px]"
                  }
                />
              ))}
            </div>

            <div className="grid gap-6 lg:hidden">
              {filtered.map((article) => (
                <Link key={article.slug} href={`/journal/${article.slug}`} className="group">
                  <div className="relative aspect-[2.4/1] overflow-hidden bg-surface">
                    <Image
                      src={article.image.src}
                      alt={article.image.alt}
                      fill
                      className="object-cover transition-transform duration-300 group-hover:scale-[1.02]"
                      sizes="100vw"
                    />
                  </div>
                  <div className="mt-3 flex items-start justify-between gap-3">
                    <div>
                      <p className="text-[10px] uppercase tracking-[0.14em] text-gold-dark">
                        {article.dateLabel}
                      </p>
                      <h2 className="mt-1 font-display text-xl text-gold">{article.title}</h2>
                    </div>
                    <Icon name="arrow-right" className="mt-2 text-gold" size={16} />
                  </div>
                </Link>
              ))}
            </div>
          </>
        )}
      </section>
    </>
  );
}

function ArticleCard({
  href,
  title,
  summary,
  meta,
  image,
  className,
  large,
}: {
  href: string;
  title: string;
  summary: string;
  meta: string;
  image: { src: string; alt: string };
  className?: string;
  large?: boolean;
}) {
  return (
    <Link
      href={href}
      className={cn(
        "group relative flex overflow-hidden border border-border bg-surface",
        className,
      )}
    >
      <Image
        src={image.src}
        alt={image.alt}
        fill
        className="object-cover transition-transform duration-300 group-hover:scale-[1.02]"
        sizes="40vw"
      />
      <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/25 to-transparent" />
      <div className="relative mt-auto p-5">
        <p className="text-[10px] uppercase tracking-[0.14em] text-gold-light/80">{meta}</p>
        <h2
          className={cn(
            "mt-2 font-display text-gold",
            large ? "text-[28px]" : "text-[20px]",
          )}
        >
          {title}
        </h2>
        {large ? (
          <p className="mt-2 max-w-sm text-sm text-muted">{summary}</p>
        ) : null}
        <span className="mt-3 inline-flex items-center gap-1 text-[11px] uppercase tracking-[0.14em] text-gold">
          Read
          <Icon name="arrow-right" size={12} />
        </span>
      </div>
    </Link>
  );
}
