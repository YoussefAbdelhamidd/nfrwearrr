export const FREE_SHIPPING_THRESHOLD = 3500;

export const announcement = {
  text: "FREE SHIPPING ON ORDERS OVER EGP 3,500 · NEW DROP: SHADOW COMBAT",
  href: "/collections",
} as const;

export const primaryNav = [
  { label: "HOME", href: "/" },
  { label: "SHOP", href: "/shop", mega: "shop" as const },
  { label: "BUNDLES", href: "/bundles" },
  { label: "COLLECTIONS", href: "/collections" },
  { label: "JOURNAL", href: "/journal" },
  { label: "ABOUT", href: "/about" },
  { label: "CONTACT", href: "/contact" },
] as const;

export const shopMegaLinks = {
  shop: [
    { label: "New arrivals", href: "/shop" },
    { label: "Mix & Match Bundles", href: "/bundles" },
    { label: "Hoodies", href: "/shop?category=hoodies" },
    { label: "Sweatpants", href: "/shop?category=sweatpants" },
    { label: "Tees", href: "/shop?category=tees" },
    { label: "Accessories", href: "/shop?category=accessories" },
    { label: "Shop all →", href: "/shop" },
  ],
  collections: [
    { label: "Shadow Combat", href: "/collections/shadow-combat" },
    { label: "Core", href: "/collections/core" },
    { label: "Horus", href: "/collections/horus" },
    { label: "All collections →", href: "/collections" },
  ],
  features: [
    {
      label: "NEW: SHADOW COMBAT →",
      href: "/collections/shadow-combat",
      image: "/images/model-1.webp",
    },
    {
      label: "CORE ESSENTIALS →",
      href: "/collections/core",
      image: "/images/p-hoodie-black.webp",
    },
  ],
} as const;

export const mobileSecondaryNav = [
  { label: "ACCOUNT", href: "/login" },
  { label: "WISHLIST", href: "/login" },
  { label: "TRACK ORDER", href: "/track" },
  { label: "HELP & FAQ", href: "/faq" },
] as const;

export const footerColumns = [
  {
    id: "shop",
    title: "SHOP",
    links: [
      { label: "New Arrivals", href: "/shop" },
      { label: "Mix & Match Bundles", href: "/bundles" },
      { label: "Hoodies", href: "/shop?category=hoodies" },
      { label: "Sweatpants", href: "/shop?category=sweatpants" },
      { label: "Tees", href: "/shop?category=tees" },
      { label: "All Collections", href: "/collections" },
    ],
  },
  {
    id: "help",
    title: "HELP",
    links: [
      { label: "Shipping & Returns", href: "/shipping" },
      { label: "Size Guide", href: "/size-guide" },
      { label: "FAQ", href: "/faq" },
      { label: "Track Order", href: "/track" },
      { label: "Contact", href: "/contact" },
    ],
  },
  {
    id: "nfr",
    title: "NFR",
    links: [
      { label: "About", href: "/about" },
      { label: "Journal", href: "/journal" },
      { label: "Instagram", href: "https://instagram.com", external: true },
      { label: "TikTok", href: "https://tiktok.com", external: true },
    ],
  },
  {
    id: "legal",
    title: "LEGAL",
    links: [
      { label: "Privacy", href: "/privacy" },
      { label: "Terms", href: "/terms" },
      { label: "Cookie Settings", href: "#cookie-settings" },
    ],
  },
] as const;

/** @deprecated Prefer footerColumns — kept for any leftover imports */
export const footerLegal = [
  { label: "Privacy Policy", href: "/privacy" },
  { label: "Terms & Conditions", href: "/terms" },
  { label: "Shipping & Returns", href: "/shipping" },
  { label: "Contact", href: "/contact" },
] as const;
