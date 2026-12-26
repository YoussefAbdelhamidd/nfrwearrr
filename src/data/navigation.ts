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
    { label: "Shop all →", href: "/shop" },
  ],
  collections: [
    { label: "Shadow Combat", href: "/collections/shadow-combat" },
    { label: "All collections →", href: "/collections" },
  ],
  features: [
    {
      label: "NEW: SHADOW COMBAT →",
      href: "/collections/shadow-combat",
      image: "/images/model-1.webp",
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
      {
        label: "Facebook",
        href: "https://www.facebook.com/share/1L1CYkTCTj/?mibextid=wwXIfr",
        external: true,
      },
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

export type NavLink = { label: string; href: string };

/**
 * Shop menu links: fixed entries plus only the categories that have products
 * (computed from the live catalog), then "Shop all".
 */
export function buildShopMenuLinks(
  categories: { label: string; href: string }[],
): NavLink[] {
  const [first, second, ...rest] = shopMegaLinks.shop;
  return [
    first,
    second,
    ...categories.map((c) => ({ label: c.label, href: c.href })),
    ...rest,
  ];
}

/** Footer SHOP column links with only stocked categories inserted. */
export function buildFooterColumns(
  categories: { label: string; href: string }[],
) {
  return footerColumns.map((col) => {
    if (col.id !== "shop") return { ...col, links: col.links.map((l) => ({ ...l })) };
    const [first, second, ...rest] = col.links;
    return {
      ...col,
      links: [
        { ...first },
        { ...second },
        ...categories.map((c) => ({ label: c.label, href: c.href })),
        ...rest.map((l) => ({ ...l })),
      ],
    };
  });
}
