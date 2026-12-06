export type JournalCategory =
  | "EDITORIALS"
  | "CAMPAIGNS"
  | "BEHIND THE COLLECTION"
  | "LOOKBOOKS";

export type JournalArticle = {
  slug: string;
  title: string;
  summary: string;
  category: JournalCategory;
  /** Placeholder — replace with real publish dates */
  dateLabel: string;
  readMinutes?: number;
  image: { src: string; alt: string };
  featured?: boolean;
  span?: "large" | "wide" | "standard";
};

export const journalFilters = [
  "ALL",
  "EDITORIALS",
  "CAMPAIGNS",
  "BEHIND THE COLLECTION",
  "LOOKBOOKS",
] as const;

/** Concept journal entries — replace with published CMS content before launch */
export const articles: JournalArticle[] = [
  {
    slug: "the-kemet-collection",
    title: "THE KEMET COLLECTION",
    summary:
      "Heritage silhouettes, contemporary form. A lookbook exploring the spirit, symbols, and strength of Kemet.",
    category: "LOOKBOOKS",
    dateLabel: "LOOKBOOK",
    readMinutes: 8,
    image: {
      src: "/nfr/assets/journal/lookbook-portrait.png",
      alt: "Kemet collection lookbook portrait",
    },
    featured: true,
    span: "large",
  },
  {
    slug: "echoes-of-the-nile",
    title: "ECHOES OF THE NILE",
    summary: "Landscapes and memory that shape the NFR visual language.",
    category: "EDITORIALS",
    dateLabel: "EDITORIAL",
    image: {
      src: "/nfr/assets/journal/nile-pyramids.png",
      alt: "Nile pyramids vista",
    },
    span: "wide",
  },
  {
    slug: "the-making-of-kemet",
    title: "THE MAKING OF KEMET",
    summary: "Behind the fabric, marks, and construction of the essentials.",
    category: "BEHIND THE COLLECTION",
    dateLabel: "BEHIND THE COLLECTION",
    image: {
      src: "/nfr/assets/journal/logo-fabric.png",
      alt: "NFR logo on fabric",
    },
  },
  {
    slug: "sacred-modernity",
    title: "SACRED MODERNITY",
    summary: "Where ancient form meets contemporary presence.",
    category: "CAMPAIGNS",
    dateLabel: "CAMPAIGN",
    image: {
      src: "/nfr/assets/journal/sacred-modernity-portrait.png",
      alt: "Sacred modernity portrait",
    },
  },
  {
    slug: "the-essentials",
    title: "THE ESSENTIALS",
    summary: "Core pieces designed to carry history into daily wear.",
    category: "EDITORIALS",
    dateLabel: "EDITORIAL",
    image: {
      src: "/nfr/assets/journal/temple-back-hoodie.png",
      alt: "Temple back hoodie",
    },
  },
  {
    slug: "icons-of-kemet",
    title: "ICONS OF KEMET",
    summary: "Symbols reinterpreted through modern streetwear.",
    category: "EDITORIALS",
    dateLabel: "EDITORIAL",
    image: {
      src: "/nfr/assets/journal/ancient-relief.png",
      alt: "Ancient relief carving",
    },
  },
];

export function getArticle(slug: string) {
  return articles.find((a) => a.slug === slug);
}
