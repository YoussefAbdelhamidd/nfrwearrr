import type { Metadata } from "next";
import { ContentHero } from "@/components/content/ContentHero";
import { LegalClient } from "@/components/content/LegalClient";

export const metadata: Metadata = {
  title: "Terms of service",
  description: "NFR terms of service.",
};

export default function TermsPage() {
  return (
    <>
      <ContentHero
        title="Privacy & terms"
        crumbs={[
          { label: "Home", href: "/" },
          { label: "Legal" },
        ]}
      />
      <LegalClient initial="terms" />
    </>
  );
}
