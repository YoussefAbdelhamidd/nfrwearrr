import type { Metadata } from "next";
import { Suspense } from "react";
import { connection } from "next/server";
import { ContentHero } from "@/components/content/ContentHero";
import { FaqClient } from "@/components/content/FaqClient";
import { getFaqContent } from "@/lib/content-data";
import { ContentSkeleton } from "@/components/ui/Skeletons";

export const metadata: Metadata = {
  title: "FAQ",
  description: "Orders, shipping, payment, returns, sizing, and account help.",
};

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
