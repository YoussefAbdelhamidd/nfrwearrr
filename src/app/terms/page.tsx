import type { Metadata } from "next";
import { Suspense } from "react";
import { connection } from "next/server";
import { ContentHero } from "@/components/content/ContentHero";
import { LegalClient } from "@/components/content/LegalClient";
import { getLegalContent } from "@/lib/content-data";
import { ContentSkeleton } from "@/components/ui/Skeletons";

export const metadata: Metadata = {
  title: "Terms of service",
  description: "NFR terms of service.",
};

export default function TermsPage() {
  return (
    <Suspense fallback={<ContentSkeleton />}>
      <Terms />
    </Suspense>
  );
}

async function Terms() {
  await connection();
  const [privacy, terms, cookies] = await Promise.all([
    getLegalContent("privacy"),
    getLegalContent("terms"),
    getLegalContent("cookies"),
  ]);

  return (
    <>
      <ContentHero
        title="Privacy & terms"
        crumbs={[
          { label: "Home", href: "/" },
          { label: "Legal" },
        ]}
      />
      <LegalClient initial="terms" docs={{ privacy, terms, cookies }} />
    </>
  );
}
