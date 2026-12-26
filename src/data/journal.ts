import type { JournalArticle } from "@/lib/catalog";

/**
 * The backend journal is the source of truth for article lists. The old
 * placeholder articles were removed; the Journal page now shows the NFRWEAR
 * brand manifesto (see `journalManifesto`). Kept as an empty fallback so an
 * API outage never resurfaces dummy stories, and so retired placeholder slugs
 * (/journal/the-nfr-code, …) return a real 404.
 */
export const staticArticles: JournalArticle[] = [];

/**
 * NFRWEAR brand manifesto — the user's exact English copy, line by line.
 * Do not reword: every string is rendered verbatim on /journal.
 */
export const journalManifesto = {
  brand: "NFRWEAR",
  headline: "FROM KEMET TO THE STREETS.",
  lead: "Our roots are ancient. Our style is timeless.",
  paragraphs: [
    "Born in Egypt, NFRWEAR takes inspiration from the legacy of Ancient Kemet and transforms it into a modern streetwear identity.",
    "The name NFR comes from the ancient Egyptian word Nefer, a symbol associated with beauty, perfection, and excellence. A name rooted in history, reimagined for a new generation.",
    "We believe fashion is more than what you wear. It’s an attitude. It’s identity. It’s the way you express yourself without saying a word.",
    "Our style lives between simplicity and aggression. From clean everyday essentials to dark aesthetics, bold graphics, and powerful ancient Egyptian symbols like the Eye of Horus, every piece carries its own character.",
  ],
  statements: [
    "Designed for the streets. Made for every move. Built for those who refuse to blend in.",
  ],
  closing: "We don’t recreate the past. We give it a new form.",
  refrain: "FROM KEMET TO THE STREETS.",
  signature: "NFRWEAR — ANCIENT ROOTS. MODERN ATTITUDE.",
} as const;
