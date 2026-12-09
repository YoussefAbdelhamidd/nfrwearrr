import type { Metadata } from "next";
import { Suspense } from "react";
import { connection } from "next/server";
import { ContentHero } from "@/components/content/ContentHero";
import { FaqClient } from "@/components/content/FaqClient";
import { getFaqContent } from "@/lib/content-data";

export const metadata: Metadata = {
  title: "FAQ",
  description: "Orders, shipping, payment, returns, sizing, and account help.",
};

export default function FaqPage() {
  return (
    <Suspense fallback={<p className="px-[var(--gutter)] py-16 text-sm text-fg-3">Loading…</p>}>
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
