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

const TOP_SLUGS = new Set([BZ, BG, CR]);

type Range = [from: number, to: number, products: string[]];

// Photo numbers are IMG_<n>.JPG from Drive. IMG_9873 does not exist.
const RANGES: Range[] = [
  [9792, 9794, [BZ, LG]],
  [9795, 9800, [BZ]],
  [9801, 9809, [BZ, LG]],
  [9810, 9815, [BZ]],
  [9816, 9821, [BZ, LG]],
  [9822, 9823, [LG]],
  [9824, 9834, [BZ, LG]],
  [9835, 9837, [BG, LG]],
  [9838, 9847, [BG]],
  [9848, 9848, [BG, LG]],
  [9849, 9849, [BG]],
  [9850, 9852, [BG, LG]],
  [9853, 9858, [BG, BZ, LG]],
  [9859, 9860, [BG, BZ]],
  [9861, 9867, [CR, LG]],
  [9868, 9870, [CR]],
  [9871, 9872, [CR, LG]],
  [9874, 9875, [CR]],
  [9876, 9883, [CR, LG]],
  [9884, 9885, [CR]],
  [9886, 9901, [CR, LG]],
  [9902, 9909, [CR, BK]],
  [9910, 9910, [CR]],
  [9911, 9912, [CR, BK]],
  [9913, 9913, [CR]],
  [9914, 9917, [CR, BK]],
  [9918, 9920, [CR]],
  [9921, 9924, [CR]],
  [9925, 9929, [CR, NB]],
  [9930, 9934, [CR]],
  [9935, 9935, [CR, NB]],
  [9936, 9937, [NB]],
  [9938, 9943, [CR, NB]],
  [9944, 9945, [CR]],
  [9946, 9950, [BG, NB]],
  [9951, 9962, [BG]],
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
 * Photos for a bundle: only photos that show the bundle's own top, ordered
 * top + sweatpants first, then top-only, followed by sweatpants close-ups that
 * don't visibly feature a top from another bundle.
 */
export function irlPhotosForBundle(topSlugs: string[], bottomSlugs: string[]): IrlPhoto[] {
  const tops = new Set(topSlugs);
  const bottoms = new Set(bottomSlugs);
  const both: IrlPhoto[] = [];
  const topOnly: IrlPhoto[] = [];
  const pantsCloseups: IrlPhoto[] = [];
  for (const { photo, products } of ALL_PHOTOS) {
    const hasOwnTop = products.some((p) => tops.has(p));
    const hasOtherTop = products.some((p) => TOP_SLUGS.has(p) && !tops.has(p));
    const hasBottom = products.some((p) => bottoms.has(p));
    if (hasOtherTop) continue;
    if (hasOwnTop && hasBottom) both.push(photo);
    else if (hasOwnTop) topOnly.push(photo);
    else if (hasBottom) pantsCloseups.push(photo);
  }
  return [...both, ...topOnly, ...pantsCloseups];
}
