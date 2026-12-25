import type { Metadata } from "next";
import { JsonLd } from "@/components/seo/JsonLd";
import { articleJsonLd, breadcrumbJsonLd, buildPageMetadata } from "@/lib/seo";
import Image from "next/image";
import Link from "next/link";
import { Suspense } from "react";
import { connection } from "next/server";
import { notFound } from "next/navigation";
import { BrandMark } from "@/components/ui/BrandMark";
import { HeroEye } from "@/components/ui/HeroEye";
import { Icon } from "@/components/ui/Icon";
import { ProductCard } from "@/components/shop/ProductCard";
import { getArticle, getArticles, getProducts } from "@/lib/catalog-data";
import { ArticleSkeleton } from "@/components/ui/Skeletons";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const article = await getArticle(slug).catch(() => null);
  const title = article?.title ?? slug.replaceAll("-", " ");
  return buildPageMetadata({
    title,
    description:
      article?.summary ||
      `${title} — read the NFR Wear Journal on Egyptian heavyweight streetwear and culture.`,
    path: `/journal/${slug}`,
    type: "article",
    image: article?.image
      ? { url: article.image.src, alt: article.image.alt }
      : undefined,
  });
}

export default function JournalArticlePage({ params }: Props) {
  return (
    <Suspense fallback={<ArticleSkeleton />}>
      <Article params={params} />
    </Suspense>
  );
}

async function Article({ params }: Props) {
  await connection();
  const { slug } = await params;
  const [article, articles, products] = await Promise.all([
    getArticle(slug),
    getArticles().catch(() => []),
    getProducts().catch(() => []),
  ]);
  if (!article) notFound();

  const next =
    articles.find((a) => a.slug !== article.slug) ??
    articles[articles.findIndex((a) => a.slug === article.slug) + 1] ??
    null;
  const shop = products.filter((p) => p.featured).slice(0, 2);
  const related = shop.length >= 2 ? shop : products.slice(0, 2);

  return (
    <article className="pb-20">
      <JsonLd
        data={[
          breadcrumbJsonLd([
            { name: "Home", path: "/" },
            { name: "Journal", path: "/journal" },
            { name: article.title, path: `/journal/${article.slug}` },
          ]),
          articleJsonLd(article),
        ]}
      />
      <div className="relative aspect-[16/9] max-h-[560px] w-full overflow-hidden border-b border-line bg-ink-900 md:aspect-[21/9]">
        <Image
          src={article.image.src}
          alt={article.image.alt}
          fill
          priority
          className="object-cover grayscale"
          sizes="100vw"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-ink-1000 via-transparent to-transparent" />
        <HeroEye placement="page" priority />
      </div>

      <div className="mx-auto max-w-[680px] px-[var(--gutter)] pt-10">
        <p className="nfr-label text-fg-3">
          {article.category} · {article.dateLabel} · 4 min read
        </p>
        <h1 className="font-display nfr-display-m mt-4 text-glow">{article.title}</h1>
        {article.summary ? (
          <p className="mt-4 text-[16px] leading-relaxed text-fg-2">{article.summary}</p>
        ) : null}

        <div className="mt-8 flex items-center justify-between gap-4 border-y border-line py-4">
          <p className="nfr-label text-fg-3">Words: NFR team</p>
          <button type="button" className="nfr-label inline-flex items-center gap-2 text-fg-2">
            Share
            <Icon name="arrow-right" size={14} />
          </button>
        </div>

        {article.body ? (
          <div className="mt-10 space-y-5 whitespace-pre-wrap text-[16px] leading-[1.7] text-fg-2">
            {article.body}
          </div>
        ) : null}

        <div className="mt-12 border border-line px-6 py-10 text-center">
          <BrandMark height={84} href={null} className="mx-auto justify-center" />
          <p className="font-display nfr-display-s mt-6 text-glow">Discipline is the drop.</p>
        </div>
      </div>

      {related.length ? (
        <section className="mx-auto mt-16 max-w-[var(--content-max)] px-[var(--gutter)]">
          <div className="flex items-center gap-4">
            <div className="h-px flex-1 bg-line" />
            <h2 className="nfr-label shrink-0 text-fg-1">Shop the story</h2>
            <div className="h-px flex-1 bg-line" />
          </div>
          <div className="mx-auto mt-8 grid max-w-3xl gap-8 sm:grid-cols-2">
            {related.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </section>
      ) : null}

      {next ? (
        <div className="mx-auto mt-16 max-w-[680px] px-[var(--gutter)]">
          <Link
            href={`/journal/${next.slug}`}
            className="flex min-h-14 items-center justify-between gap-4 border border-line px-5 nfr-label text-fg-1 transition-shadow hover:shadow-[var(--glow-outline)]"
          >
            <span>Next article: {next.title}</span>
            <Icon name="arrow-right" size={16} />
          </Link>
        </div>
      ) : null}
    </article>
  );
}
