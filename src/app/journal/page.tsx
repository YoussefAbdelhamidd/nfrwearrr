import type { Metadata } from "next";
import { buildPageMetadata } from "@/lib/seo";
import { JournalClient } from "@/components/journal/JournalClient";

export const metadata: Metadata = buildPageMetadata({
  title: "Journal — From Kemet to the Streets | المدونة",
  description:
    "NFRWEAR — From Kemet to the Streets. Born in Egypt, inspired by the legacy of Ancient Kemet. Ancient roots. Modern attitude. من كيميت إلى الشوارع.",
  path: "/journal",
  keywords: [
    "NFRWEAR",
    "NFR Wear journal",
    "From Kemet to the Streets",
    "Ancient Kemet streetwear",
    "Egyptian streetwear culture",
    "Eye of Horus streetwear",
    "ثقافة الستريت وير في مصر",
  ],
  appendCoreKeywords: false,
});

export default function JournalPage() {
  return <JournalClient />;
}
