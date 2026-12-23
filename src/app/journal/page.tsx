import type { Metadata } from "next";
import { Suspense } from "react";
import { connection } from "next/server";
import { JournalClient } from "@/components/journal/JournalClient";
import { getArticles } from "@/lib/catalog-data";
import { JournalSkeleton } from "@/components/ui/Skeletons";

export const metadata: Metadata = {
  title: "The journal",
  description: "Culture, drops, and discipline from NFR.",
};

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
