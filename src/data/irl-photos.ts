/**
 * Original, unedited Google Drive photos ("nfr" folder) mapped to the products
 * they clearly show. Used by the "See it in real life" album on product pages.
 * Files live in /images/irl/tile (square-crop tiles) and /images/irl/full (lightbox).
 */
export type IrlPhoto = {
  id: string;
  /** width / height of the full image */
  width: number;
  height: number;
};

const BZ = "nfr-black-double-zip-up-hoodie";
const BG = "nfr-burgundy-double-zip-up-hoodie";
const CR = "nfr-black-crewneck";
const LG = "nfr-light-gray-sweatpants";
const BK = "nfr-black-sweatpants";
const NB = "nfr-midnight-blue-sweatpants";

type Range = [from: number, to: number, products: string[]];

// Photo numbers are IMG_<n>.JPG from Drive. IMG_9873 does not exist.
const RANGES: Range[] = [
  [9792, 9794, [BZ, LG]],
  [9795, 9800, [BZ]],
  [9801, 9804, [BZ, LG]],
  [9805, 9805, [LG]],
  [9806, 9813, [BZ, LG]],
  [9814, 9815, [BZ]],
  [9816, 9821, [BZ, LG]],
  [9822, 9823, [LG]],
  [9824, 9834, [BZ, LG]],
  [9835, 9837, [BG, LG]],
  [9838, 9847, [BG]],
  [9848, 9852, [BG, LG]],
  [9853, 9858, [BG, BZ, LG]],
  [9859, 9860, [BG, BZ]],
  [9861, 9868, [CR, LG]],
  [9869, 9870, [CR]],
  [9871, 9872, [CR, LG]],
  [9874, 9901, [CR, LG]],
  [9902, 9912, [CR, BK]],
  [9913, 9913, [BK]],
  [9914, 9917, [CR, BK]],
  [9918, 9920, [CR]],
  [9921, 9924, [CR, BK]],
  [9925, 9943, [CR, NB]],
  [9944, 9945, [CR]],
  [9946, 9962, [BG, NB]],
];

const BY_PRODUCT = new Map<string, IrlPhoto[]>();
/** Every photo in Drive order, with the products it clearly shows. */
const ALL_PHOTOS: { photo: IrlPhoto; products: string[] }[] = [];
for (const [from, to, products] of RANGES) {
  for (let n = from; n <= to; n++) {
    const photo: IrlPhoto = { id: `IMG_${n}`, width: 1600, height: 2400 };
    ALL_PHOTOS.push({ photo, products });
    for (const p of products) {
      const list = BY_PRODUCT.get(p) ?? [];
      list.push(photo);
      BY_PRODUCT.set(p, list);
    }
  }
}

export function irlPhotosForProduct(slug: string): IrlPhoto[] {
  return BY_PRODUCT.get(slug) ?? [];
}

export const irlTileSrc = (id: string) => `/images/irl/tile/${id}.webp`;
export const irlFullSrc = (id: string) => `/images/irl/full/${id}.webp`;

/**
 * Photos for a bundle: every photo showing one of the bundle's tops or
 * sweatpants colorways, deduplicated. Photos that show both a bundle top and
 * bundle sweatpants come first; the remaining top-only and pants-only photos
 * are then interleaved so the loop mixes both garments.
 */
export function irlPhotosForBundle(topSlugs: string[], bottomSlugs: string[]): IrlPhoto[] {
  const tops = new Set(topSlugs);
  const bottoms = new Set(bottomSlugs);
  const both: IrlPhoto[] = [];
  const topOnly: IrlPhoto[] = [];
  const pantsOnly: IrlPhoto[] = [];
  for (const { photo, products } of ALL_PHOTOS) {
    const hasTop = products.some((p) => tops.has(p));
    const hasBottom = products.some((p) => bottoms.has(p));
    if (hasTop && hasBottom) both.push(photo);
    else if (hasTop) topOnly.push(photo);
    else if (hasBottom) pantsOnly.push(photo);
  }
  const mixed: IrlPhoto[] = [];
  // Spread the shorter list evenly across the longer one.
  const [long, short] = topOnly.length >= pantsOnly.length ? [topOnly, pantsOnly] : [pantsOnly, topOnly];
  let si = 0;
  for (let li = 0; li < long.length; li++) {
    mixed.push(long[li]);
    const target = Math.floor(((li + 1) * short.length) / Math.max(1, long.length));
    while (si < target) mixed.push(short[si++]);
  }
  while (si < short.length) mixed.push(short[si++]);
  return [...both, ...mixed];
}
