import type { Metadata } from "next";
import { buildPageMetadata } from "@/lib/seo";
import { Suspense } from "react";
import { connection } from "next/server";
import { ContentHero } from "@/components/content/ContentHero";
import { LegalClient } from "@/components/content/LegalClient";
import type { LegalDoc } from "@/data/legal";
import { getLegalContent } from "@/lib/content-data";
import { ContentSkeleton } from "@/components/ui/Skeletons";

export const metadata: Metadata = buildPageMetadata({
  title: "Privacy Policy | سياسة الخصوصية",
  description:
    "NFR Wear privacy policy, data protection, and cookies notice for nfrwear.com. سياسة الخصوصية لموقع نفر وير.",
  path: "/privacy",
});

type Props = { searchParams: Promise<{ tab?: string }> };

export default function PrivacyPage(props: Props) {
  return (
    <Suspense fallback={<ContentSkeleton />}>
      <LegalPage {...props} fallback="privacy" />
    </Suspense>
  );
}

async function LegalPage({
  searchParams,
  fallback,
}: Props & { fallback: LegalDoc }) {
  await connection();
  const { tab } = await searchParams;
  const initial: LegalDoc =
    tab === "cookies" || tab === "terms" || tab === "privacy" ? tab : fallback;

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
      <LegalClient
        initial={initial}
        docs={{ privacy, terms, cookies }}
      />
    </>
  );
}
