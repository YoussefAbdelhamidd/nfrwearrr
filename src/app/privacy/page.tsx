import type { Metadata } from "next";
import { Suspense } from "react";
import { ContentHero } from "@/components/content/ContentHero";
import { LegalClient } from "@/components/content/LegalClient";
import type { LegalDoc } from "@/data/legal";

export const metadata: Metadata = {
  title: "Privacy & Terms",
  description: "NFR privacy policy, terms of service, and cookies.",
};

type Props = { searchParams: Promise<{ tab?: string }> };

export default function PrivacyPage(props: Props) {
  return (
    <Suspense fallback={<p className="px-[var(--gutter)] py-16 text-sm text-fg-3">Loading…</p>}>
      <LegalPage {...props} fallback="privacy" />
    </Suspense>
  );
}

async function LegalPage({
  searchParams,
  fallback,
}: Props & { fallback: LegalDoc }) {
  const { tab } = await searchParams;
  const initial: LegalDoc =
    tab === "cookies" || tab === "terms" || tab === "privacy" ? tab : fallback;

  return (
    <>
      <ContentHero
        title="Privacy & terms"
        crumbs={[
          { label: "Home", href: "/" },
          { label: "Legal" },
        ]}
      />
      <LegalClient initial={initial} />
    </>
  );
}
