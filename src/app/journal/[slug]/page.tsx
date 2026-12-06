import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { articles, getArticle } from "@/data/journal";
import { Icon } from "@/components/ui/Icon";

type Props = { params: Promise<{ slug: string }> };

export async function generateStaticParams() {
  return articles.map((a) => ({ slug: a.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const article = getArticle(slug);
  if (!article) return { title: "Journal" };
  return { title: article.title, description: article.summary };
}

export default async function JournalArticlePage({ params }: Props) {
  const { slug } = await params;
  const article = getArticle(slug);
  if (!article) notFound();

  return (
    <article className="mx-auto max-w-3xl px-5 py-12 lg:px-8">
      <Link
        href="/journal"
        className="inline-flex items-center gap-2 text-[12px] uppercase tracking-[0.14em] text-gold"
      >
        <Icon name="arrow-left" size={14} />
        Back to journal
      </Link>
      <p className="mt-8 text-[11px] uppercase tracking-[0.2em] text-gold-dark">
        {article.category} · {article.dateLabel}
      </p>
      <h1 className="mt-3 font-display text-[40px] leading-tight text-gold md:text-[52px]">
        {article.title}
      </h1>
      <p className="mt-5 font-editorial text-lg italic text-muted">{article.summary}</p>
      <div className="relative mt-10 aspect-[16/9] overflow-hidden border border-border">
        <Image
          src={article.image.src}
          alt={article.image.alt}
          fill
          className="object-cover"
          sizes="800px"
          priority
        />
      </div>
      <div className="prose-invert mt-10 space-y-5 text-[15px] leading-relaxed text-muted">
        <p>
          This entry is a design placeholder from the NFR concept kit. Replace with
          published editorial content before launch. Do not treat concept copy as
          verified brand history.
        </p>
        <p>
          NFR explores the dialogue between Kemet heritage and contemporary
          streetwear — form, symbol, fabric, and presence.
        </p>
      </div>
    </article>
  );
}
