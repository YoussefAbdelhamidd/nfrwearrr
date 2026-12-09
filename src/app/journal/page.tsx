import type { Metadata } from "next";
import { Suspense } from "react";
import { connection } from "next/server";
import { JournalClient } from "@/components/journal/JournalClient";
import { getArticles } from "@/lib/catalog-data";

export const metadata: Metadata = {
  title: "The journal",
  description: "Culture, drops, and discipline from NFR.",
};

export default function JournalPage() {
  return (
    <Suspense fallback={<p className="px-[var(--gutter)] py-16 text-sm text-fg-3">Loading the journal…</p>}>
      <JournalData />
    </Suspense>
  );
}

async function JournalData() {
  await connection();
  const articles = await getArticles();
  return <JournalClient articles={articles} />;
}
