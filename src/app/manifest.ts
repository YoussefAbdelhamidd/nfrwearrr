import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "NFR Wear — Egyptian Heavyweight Streetwear | نفر وير",
    short_name: "NFR Wear",
    description:
      "Egyptian black-and-white heavyweight streetwear. Heavyweight hoodies, double zip-up hoodies, crewnecks, baggy balloon sweatpants, and mix-and-match bundles.",
    start_url: "/",
    display: "standalone",
    background_color: "#050505",
    theme_color: "#050505",
    lang: "en",
    icons: [
      {
        src: "/icon.png",
        sizes: "512x512",
        type: "image/png",
      },
      {
        src: "/apple-icon.png",
        sizes: "180x180",
        type: "image/png",
      },
    ],
  };
}
