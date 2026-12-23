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
  core: {
    eyebrow: "Essentials",
    tagline: "The everyday uniform",
    blurb: "Oversized fits. Heavyweight premiums. Made to endure.",
    image: assets.photos.bannerTops,
  },
  horus: {
    eyebrow: "Capsule · Placeholder",
    tagline: "Watch everything",
    blurb: "Mark of focus. Graphic tees and light layers.",
    image: assets.photos.bannerBottoms,
    eyeMark: true,
  },
};

export const fallbackCollections = [
  {
    slug: "shadow-combat",
    name: "Shadow Combat",
    description: "Discipline / Power / Control",
  },
  {
    slug: "core",
    name: "Core",
    description: "The everyday uniform",
  },
  {
    slug: "horus",
    name: "Horus",
    description: "Watch everything",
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
