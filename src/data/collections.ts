import { assets } from "@/data/assets";

/** Presentation layer for collection cards — API only returns slug/name/description. */
export const collectionPresentation: Record<
  string,
  {
    eyebrow: string;
    tagline: string;
    blurb?: string;
    image: { src: string; alt: string };
    featured?: boolean;
    /** Glowing Eye of Horus printed on the garment (Horus capsule art direction). */
    eyeMark?: boolean;
  }
> = {
  "shadow-combat": {
    eyebrow: "New collection",
    tagline: "Discipline / Power / Control",
    blurb:
      "Built for training at night — heavyweight pieces cut for movement and presence.",
    image: assets.photos.bannerSets,
    featured: true,
  },
};

export const fallbackCollections = [
  {
    slug: "shadow-combat",
    name: "Shadow Combat",
    description: "Discipline / Power / Control",
  },
] as const;

export function presentCollection(slug: string) {
  const key = slug.toLowerCase();
  return (
    collectionPresentation[key] ?? {
      eyebrow: "Collection",
      tagline: "Explore the drop",
      image: assets.photos.heroMain,
      featured: false,
    }
  );
}
