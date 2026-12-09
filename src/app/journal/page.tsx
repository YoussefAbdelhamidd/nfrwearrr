import type { Metadata } from "next";
import { Suspense } from "react";
import { connection } from "next/server";
import { JournalClient } from "@/components/journal/JournalClient";
import { getArticles } from "@/lib/catalog-data";

export const metadata: Metadata = {
  title: "Journal",
  description: "Stories of Kemet — heritage, fashion, and culture from NFR.",
};

export default function JournalPage() {
  return (
    <Suspense fallback={<p className="px-5 py-16 text-sm text-muted">Loading the journal…</p>}>
      <JournalData />
    </Suspense>
  );
}

async function JournalData() {
  await connection();
  const articles = await getArticles();
  return <JournalClient articles={articles} />;
}
