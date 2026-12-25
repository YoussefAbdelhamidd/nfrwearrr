import type { Metadata } from "next";
import { JsonLd } from "@/components/seo/JsonLd";
import { breadcrumbJsonLd, buildPageMetadata, faqPageJsonLd } from "@/lib/seo";
import { Suspense } from "react";
import { connection } from "next/server";
import { ContentHero } from "@/components/content/ContentHero";
import { FaqClient } from "@/components/content/FaqClient";
import { getFaqContent } from "@/lib/content-data";
import { ContentSkeleton } from "@/components/ui/Skeletons";

export const metadata: Metadata = buildPageMetadata({
  title: "FAQ — Orders, Shipping, COD & Sizing | الأسئلة الشائعة",
  description:
    "Answers to frequently asked questions about NFR Wear orders, Egypt-wide delivery, cash on delivery (COD), oversized sizing, and returns. الأسئلة الشائعة عن الطلبات والشحن والدفع عند الاستلام والمقاسات في مصر.",
  path: "/faq",
  keywords: [
    "NFR Wear FAQ",
    "cash on delivery Egypt streetwear",
    "الأسئلة الشائعة نفر وير",
    "دفع عند الاستلام مصر",
  ],
});

export default function FaqPage() {
  return (
    <Suspense fallback={<ContentSkeleton variant="accordion" />}>
      <Faq />
    </Suspense>
  );
}

async function Faq() {
  await connection();
  const { categories, items } = await getFaqContent();

  return (
    <>
      <JsonLd
        data={[
          breadcrumbJsonLd([
            { name: "Home", path: "/" },
            { name: "FAQ", path: "/faq" },
          ]),
          ...(items.length > 0
            ? [
                faqPageJsonLd(
                  items.map((item) => ({
                    question: item.question,
                    answer: item.answer,
                  })),
                ),
              ]
            : []),
        ]}
      />
      <ContentHero
        title="FAQ"
        crumbs={[
          { label: "Home", href: "/" },
          { label: "Help", href: "/faq" },
          { label: "FAQ" },
        ]}
      />
      <FaqClient categories={categories} items={items} />
    </>
  );
}
