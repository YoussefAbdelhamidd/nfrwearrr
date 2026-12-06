import type { Metadata } from "next";
import { JournalClient } from "@/components/journal/JournalClient";

export const metadata: Metadata = {
  title: "Journal",
  description: "Stories of Kemet — heritage, fashion, and culture from NFR.",
};

export default function JournalPage() {
  return <JournalClient />;
}
