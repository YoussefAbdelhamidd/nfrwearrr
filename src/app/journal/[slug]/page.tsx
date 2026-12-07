import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Suspense } from "react";
import { connection } from "next/server";
import { notFound } from "next/navigation";
import { Icon } from "@/components/ui/Icon";
import { getArticle } from "@/lib/catalog-data";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  return { title: slug.replaceAll("-", " ") };
}

export default function JournalArticlePage({ params }: Props) {
  return (
    <Suspense fallback={<p className="px-5 py-16 text-sm text-muted">Loading story…</p>}>
      <Article params={params} />
    </Suspense>
  );
}

async function Article({ params }: Props) {
  await connection();
  const { slug } = await params;
  const article = await getArticle(slug);
  if (!article) notFound();

  return (
    <article className="mx-auto max-w-3xl px-5 py-12 lg:px-8">
      <Link href="/journal" className="inline-flex items-center gap-2 text-[12px] uppercase tracking-[0.14em] text-gold">
        <Icon name="arrow-left" size={14} />
        Back to journal
      </Link>
      <p className="mt-8 text-[11px] uppercase tracking-[0.2em] text-gold-dark">
        {article.category} · {article.dateLabel}
      </p>
      <h1 className="mt-3 font-display text-[40px] leading-tight text-gold md:text-[52px]">{article.title}</h1>
      {article.summary ? <p className="mt-5 font-editorial text-lg italic text-muted">{article.summary}</p> : null}
      <div className="relative mt-10 aspect-[16/9] overflow-hidden border border-border">
        <Image src={article.image.src} alt={article.image.alt} fill className="object-cover" sizes="800px" priority />
      </div>
      {article.body ? (
        <div className="mt-10 whitespace-pre-wrap text-[15px] leading-relaxed text-muted">{article.body}</div>
      ) : null}
    </article>
  );
}
