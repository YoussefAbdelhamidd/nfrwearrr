import type { Metadata } from "next";
import { buildPageMetadata } from "@/lib/seo";
import { Suspense } from "react";
import { connection } from "next/server";
import { ContentHero } from "@/components/content/ContentHero";
import { LegalClient } from "@/components/content/LegalClient";
import { getLegalContent } from "@/lib/content-data";
import { ContentSkeleton } from "@/components/ui/Skeletons";

export const metadata: Metadata = buildPageMetadata({
  title: "Terms & Conditions | الشروط والأحكام",
  description:
    "NFR Wear terms of service and conditions for shopping on nfrwear.com in Egypt. الشروط والأحكام لموقع نفر وير.",
  path: "/terms",
});

export default function TermsPage() {
  return (
    <Suspense fallback={<ContentSkeleton />}>
      <Terms />
    </Suspense>
  );
}

async function Terms() {
  await connection();
  const terms = await getLegalContent("terms");

  return (
    <>
      <ContentHero
        title="Terms & Conditions"
        crumbs={[
          { label: "Home", href: "/" },
          { label: "Legal" },
        ]}
      />
      <LegalClient initial="terms" docs={{ terms }} />
    </>
  );
}
