import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  cacheComponents: true,
  partialPrefetching: true,
  images: {
    qualities: [75, 85, 88, 90, 92, 95],
    dangerouslyAllowLocalIP: true,
    remotePatterns: [
      { protocol: "https", hostname: "nfrwear.com", pathname: "/images/**" },
      { protocol: "https", hostname: "www.nfrwear.com", pathname: "/images/**" },
      { protocol: "https", hostname: "nfr-backend.ethiodeploy.app", pathname: "/storage/**" },
      { protocol: "http", hostname: "127.0.0.1", pathname: "/storage/**" },
      { protocol: "http", hostname: "localhost", pathname: "/storage/**" },
    ],
  },
  async redirects() {
    return [
      // Old placeholder collections now point at our real collection.
      { source: "/collections/core", destination: "/collections/shadow-combat", permanent: true },
      { source: "/collections/horus", destination: "/collections/shadow-combat", permanent: true },
      { source: "/collections/essentials", destination: "/collections/shadow-combat", permanent: true },
    ];
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
