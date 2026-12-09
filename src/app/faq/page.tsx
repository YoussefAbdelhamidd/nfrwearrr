import type { Metadata } from "next";
import { ContentHero } from "@/components/content/ContentHero";
import { FaqClient } from "@/components/content/FaqClient";

export const metadata: Metadata = {
  title: "FAQ",
  description: "Orders, shipping, payment, returns, sizing, and account help.",
};

export default function FaqPage() {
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
      <FaqClient />
    </>
  );
}
