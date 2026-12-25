import type { Metadata } from "next";
import { buildPageMetadata } from "@/lib/seo";
import { Suspense } from "react";
import { connection } from "next/server";
import { JournalClient } from "@/components/journal/JournalClient";
import { getArticles } from "@/lib/catalog-data";
import { JournalSkeleton } from "@/components/ui/Skeletons";

export const metadata: Metadata = buildPageMetadata({
  title: "The Journal — Streetwear Culture & Drops | المجلة",
  description:
    "Culture, drops, heavyweight fleece craft, and the NFR Wear mindset from Egypt. مقالات وثقافة الستريت وير من نفر وير.",
  path: "/journal",
  keywords: [
    "NFR Wear journal",
    "Egyptian streetwear culture",
    "ثقافة الستريت وير في مصر",
  ],
});

export default function JournalPage() {
  return (
    <Suspense fallback={<JournalSkeleton />}>
      <JournalData />
    </Suspense>
  );
}

async function JournalData() {
  await connection();
  const articles = await getArticles();
  return <JournalClient articles={articles} />;
}
