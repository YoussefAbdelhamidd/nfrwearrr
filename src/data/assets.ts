/**
 * Round 2 monochrome brand assets: WebP product/lifestyle photography
 * plus the Eye of Horus mark and smoke/grain textures.
 * Files live in /public/images and /public/brand.
 */
export const assets = {
  brand: {
    eye: { src: "/brand/eye-of-horus.svg", alt: "", width: 583, height: 356 },
    /** Textured metallic Eye of Horus for hero layering (WebP + alpha). */
    heroEye: {
      src: "/brand/hero-horus-eye.webp",
      alt: "",
      width: 1024,
      height: 512,
    },
    /** smoke.jpg is 1280x720: swap in a hi-res file here (and in globals.css --smoke-url). */
    smoke: { src: "/brand/smoke.jpg", alt: "", width: 1280, height: 720 },
  },
  photos: {
    heroMain: {
      src: "/images/catalog/hero-main.webp",
      alt: "Two NFR models in burgundy and black double zip-up hoodies with light gray sweatpants",
      width: 1280,
      height: 720,
    },
    bannerTops: {
      src: "/images/catalog/banner-tops.webp",
      alt: "NFR heavyweight tops, crewnecks, and double zip-up hoodies",
      width: 1280,
      height: 720,
    },
    bannerBottoms: {
      src: "/images/catalog/banner-bottoms.webp",
      alt: "NFR heavyweight oversized sweatpants in pitch black, light gray, and midnight blue",
      width: 1280,
      height: 720,
    },
    bannerSets: {
      src: "/images/catalog/banner-sets.webp",
      alt: "NFR full sets and studio editorial lookbook",
      width: 1280,
      height: 720,
    },
    heroCrewneck: {
      src: "/images/hero-crewneck.webp",
      alt: "Black NFR crewneck sweatshirt with white NFRWEAR chest logo floating against black with rim light",
      width: 1600,
      height: 1600,
    },
    heroHoodie: {
      src: "/images/hero-hoodie.webp",
      alt: "Black NFR hoodie floating against black with rim light",
      width: 1024,
      height: 1024,
    },
    model1: {
      src: "/images/model-1.webp",
      alt: "Man looking over his shoulder in a black hoodie with Eye of Horus on the hood",
      width: 819,
      height: 1024,
    },
    model2: {
      src: "/images/model-2.webp",
      alt: "Silhouette in hoodie and sweatpants backlit by smoke",
      width: 655,
      height: 819,
    },
    hoodieBlack: {
      src: "/images/p-hoodie-black.webp",
      alt: "Black oversized NFR hoodie on black",
      width: 819,
      height: 1024,
    },
    hoodieGrey: {
      src: "/images/p-hoodie-grey.webp",
      alt: "Charcoal grey oversized NFR hoodie on black",
      width: 655,
      height: 819,
    },
    pantsBlack: {
      src: "/images/p-pants-black.webp",
      alt: "Black NFR sweatpants on black",
      width: 819,
      height: 1024,
    },
    pantsGrey: {
      src: "/images/p-pants-grey.webp",
      alt: "Grey NFR sweatpants on black",
      width: 819,
      height: 1024,
    },
    teeBlack: {
      src: "/images/p-tee-black.jpg",
      alt: "Black oversized tee floating in smoke",
      width: 864,
      height: 1152,
    },
    sleeve: {
      src: "/images/detail-sleeve.jpg",
      alt: "Close-up of NFR sleeve cuff and heavyweight fleece",
      width: 864,
      height: 1152,
    },
    fabric1: {
      src: "/images/detail-nfr-patch.webp",
      alt: "Embroidered NFR patch on heavyweight black fleece",
      width: 819,
      height: 819,
    },
    fabric2: {
      src: "/images/fabric-2.jpg",
      alt: "Macro of grey ribbed knit cuff and jersey in fog",
      width: 1152,
      height: 864,
    },
    fabricMacro: {
      src: "/images/fabric-1.jpg",
      alt: "Macro texture of black heavyweight fleece",
      width: 1152,
      height: 864,
    },
  },
} as const;
