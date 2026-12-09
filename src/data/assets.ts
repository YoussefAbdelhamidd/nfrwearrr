/**
 * Round 2 monochrome brand assets: neon-white photography on black (static JPGs
 * from the design pack) plus the Eye of Horus mark and smoke/grain textures.
 * Files live in /public/images and /public/brand. No other photography.
 */
export const assets = {
  brand: {
    eye: { src: "/brand/eye-of-horus.svg", alt: "", width: 650, height: 500 },
    /** smoke.jpg is 1280x720: swap in a hi-res file here (and in globals.css --smoke-url). */
    smoke: { src: "/brand/smoke.jpg", alt: "", width: 1280, height: 720 },
  },
  photos: {
    heroHoodie: {
      src: "/images/hero-hoodie.jpg",
      alt: "Black hoodie floating in thick white smoke on a black background",
      width: 1280,
      height: 720,
    },
    model1: {
      src: "/images/model-1.jpg",
      alt: "Man in a black hoodie with the hood up, face half in shadow, in thick smoke",
      width: 1152,
      height: 864,
    },
    model2: {
      src: "/images/model-2.jpg",
      alt: "Man from behind in a black hood under a single spotlight and smoke",
      width: 864,
      height: 1152,
    },
    hoodieBlack: {
      src: "/images/p-hoodie-black.jpg",
      alt: "Black oversized hoodie under a hard spotlight with smoke at the base",
      width: 864,
      height: 1152,
    },
    hoodieGrey: {
      src: "/images/p-hoodie-grey.jpg",
      alt: "Charcoal grey oversized hoodie spotlit in smoke",
      width: 864,
      height: 1152,
    },
    pantsBlack: {
      src: "/images/p-pants-black.jpg",
      alt: "Black jogger sweatpants spotlit with smoke at the ankles",
      width: 864,
      height: 1152,
    },
    pantsGrey: {
      src: "/images/p-pants-grey.jpg",
      alt: "Grey jogger sweatpants floating in fog under a spotlight",
      width: 864,
      height: 1152,
    },
    teeBlack: {
      src: "/images/p-tee-black.jpg",
      alt: "Black oversized tee floating in smoke",
      width: 864,
      height: 1152,
    },
    sleeve: {
      src: "/images/detail-sleeve.jpg",
      alt: "Close-up of a black hoodie sleeve with wisps of smoke",
      width: 1024,
      height: 1024,
    },
    fabric1: {
      src: "/images/fabric-1.jpg",
      alt: "Macro of heavyweight black fleece with a seam and smoke",
      width: 1152,
      height: 864,
    },
    fabric2: {
      src: "/images/fabric-2.jpg",
      alt: "Macro of grey ribbed knit cuff and jersey in fog",
      width: 1152,
      height: 864,
    },
  },
} as const;
