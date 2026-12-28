export type OrderStatus =
  | "pending_confirmation"
  | "confirmed"
  | "processing"
  | "packed"
  | "unknown"
  | "shipped"
  | "delivered"
  | "returned"
  | "cancelled";

export type TrackerStep = {
  id: string;
  label: string;
  date: string;
  state: "done" | "current" | "todo";
};

export type AccountOrderItem = {
  id: string;
  name: string;
  size: string;
  sku?: string;
  color?: string;
  qty: number;
  unitPrice: number;
  lineTotal?: number;
  image: string;
  visuals?: import("@/lib/order-images").OrderVisual[];
  href: string;
};

export type AccountOrder = {
  id: string;
  number: string;
  dateLabel: string;
  placedAt: string;
  placedAtTime?: string;
  updatedAt?: string;
  status: OrderStatus;
  statusLabel?: string;
  paymentLabel: string;
  paymentMethod: "cod" | "wallet" | "card" | "instapay" | "unknown";
  itemCount: number;
  itemsSummary: string;
  total: number;
  currency: string;
  subtotal: number;
  discount: number;
  discountCode?: string;
  shipping: number;
  tax?: number;
  codFee: number;
  tracker: TrackerStep[];
  shippingAddress: {
    name: string;
    lines: string[];
    phone: string;
  };
  items: AccountOrderItem[];
};

export type AccountAddress = {
  id: string;
  label: string;
  name: string;
  lines: string[];
  phone: string;
  isDefault: boolean;
};

export type WishlistSeed = {
  slug: string;
  forceStatus?: "sold_out" | "low_stock";
};

export const DEMO_FIRST_NAME = "Ahmed";

export const accountOrders: AccountOrder[] = [
  {
    id: "10482",
    number: "NFR-10482",
    dateLabel: "Dec 3, 2026",
    placedAt: "Dec 3, 2026",
    status: "shipped",
    paymentLabel: "Pay on delivery",
    paymentMethod: "cod",
    itemCount: 4,
    itemsSummary: "4 items",
    total: 6240,
    currency: "EGP",
    subtotal: 6900,
    discount: 690,
    discountCode: "NFR10",
    shipping: 0,
    codFee: 30,
    tracker: [
      { id: "ordered", label: "Ordered", date: "Dec 3", state: "done" },
      { id: "packed", label: "Packed", date: "Dec 4", state: "done" },
      { id: "shipped", label: "Shipped", date: "Dec 5", state: "current" },
      { id: "ofd", label: "Out for delivery", date: "—", state: "todo" },
      { id: "delivered", label: "Delivered", date: "Est. Dec 9", state: "todo" },
    ],
    shippingAddress: {
      name: "Ahmed Magdy",
      lines: ["12 Shadow St, Apt 4", "New Cairo, Cairo 11835"],
      phone: "+20 100 000 0000",
    },
    items: [
      {
        id: "1",
        name: "NFR Black Double Zip-Up Hoodie",
        size: "L",
        qty: 1,
        unitPrice: 850,
        image: "/images/thumbnails/nfr-black-double-zip-up-hoodie.webp",
        href: "/shop",
      },
      {
        id: "2",
        name: "NFR Light Gray Sweatpants",
        size: "M",
        qty: 1,
        unitPrice: 800,
        image: "/images/thumbnails/nfr-light-gray-sweatpants.webp",
        href: "/shop",
      },
      {
        id: "3",
        name: "NFR Black Crewneck",
        size: "L",
        qty: 2,
        unitPrice: 750,
        image: "/images/thumbnails/nfr-black-crewneck.webp",
        href: "/shop",
      },
    ],
  },
  {
    id: "10391",
    number: "NFR-10391",
    dateLabel: "Nov 18, 2026",
    placedAt: "Nov 18, 2026",
    status: "delivered",
    paymentLabel: "Card",
    paymentMethod: "card",
    itemCount: 2,
    itemsSummary: "2 items",
    total: 4600,
    currency: "EGP",
    subtotal: 4600,
    discount: 0,
    shipping: 0,
    codFee: 0,
    tracker: [
      { id: "ordered", label: "Ordered", date: "Nov 18", state: "done" },
      { id: "packed", label: "Packed", date: "Nov 18", state: "done" },
      { id: "shipped", label: "Shipped", date: "Nov 19", state: "done" },
      { id: "ofd", label: "Out for delivery", date: "Nov 21", state: "done" },
      { id: "delivered", label: "Delivered", date: "Nov 21", state: "done" },
    ],
    shippingAddress: {
      name: "Ahmed Magdy",
      lines: ["12 Shadow St, Apt 4", "New Cairo, Cairo 11835"],
      phone: "+20 100 000 0000",
    },
    items: [
      {
        id: "1",
        name: "Shadow Combat Hoodie",
        size: "L",
        qty: 1,
        unitPrice: 850,
        image: "/images/thumbnails/nfr-black-double-zip-up-hoodie.webp",
        href: "/shop",
      },
      {
        id: "2",
        name: "NFR Black Crewneck",
        size: "M",
        qty: 1,
        unitPrice: 800,
        image: "/images/thumbnails/nfr-black-crewneck.webp",
        href: "/shop",
      },
    ],
  },
  {
    id: "10244",
    number: "NFR-10244",
    dateLabel: "Oct 2, 2026",
    placedAt: "Oct 2, 2026",
    status: "processing",
    paymentLabel: "InstaPay",
    paymentMethod: "instapay",
    itemCount: 1,
    itemsSummary: "1 item",
    total: 850,
    currency: "EGP",
    subtotal: 850,
    discount: 0,
    shipping: 0,
    codFee: 0,
    tracker: [
      { id: "ordered", label: "Ordered", date: "Oct 2", state: "done" },
      { id: "packed", label: "Packed", date: "—", state: "current" },
      { id: "shipped", label: "Shipped", date: "—", state: "todo" },
      { id: "ofd", label: "Out for delivery", date: "—", state: "todo" },
      { id: "delivered", label: "Delivered", date: "—", state: "todo" },
    ],
    shippingAddress: {
      name: "Ahmed Magdy",
      lines: ["12 Shadow St, Apt 4", "New Cairo, Cairo 11835"],
      phone: "+20 100 000 0000",
    },
    items: [
      {
        id: "1",
        name: "NFR Black Double Zip-Up Hoodie",
        size: "L",
        qty: 1,
        unitPrice: 850,
        image: "/images/thumbnails/nfr-black-double-zip-up-hoodie.webp",
        href: "/shop",
      },
    ],
  },
  {
    id: "10102",
    number: "NFR-10102",
    dateLabel: "Aug 14, 2026",
    placedAt: "Aug 14, 2026",
    status: "returned",
    paymentLabel: "Pay on delivery",
    paymentMethod: "cod",
    itemCount: 1,
    itemsSummary: "1 item",
    total: 800,
    currency: "EGP",
    subtotal: 800,
    discount: 0,
    shipping: 0,
    codFee: 30,
    tracker: [
      { id: "ordered", label: "Ordered", date: "Aug 14", state: "done" },
      { id: "packed", label: "Packed", date: "Aug 14", state: "done" },
      { id: "shipped", label: "Shipped", date: "Aug 15", state: "done" },
      { id: "ofd", label: "Out for delivery", date: "Aug 17", state: "done" },
      { id: "delivered", label: "Returned", date: "Aug 22", state: "done" },
    ],
    shippingAddress: {
      name: "Ahmed Magdy",
      lines: ["12 Shadow St, Apt 4", "New Cairo, Cairo 11835"],
      phone: "+20 100 000 0000",
    },
    items: [
      {
        id: "1",
        name: "NFR Black Sweatpants",
        size: "M",
        qty: 1,
        unitPrice: 800,
        image: "/images/thumbnails/nfr-black-sweatpants.webp",
        href: "/shop",
      },
    ],
  },
];

export const accountAddresses: AccountAddress[] = [
  {
    id: "home",
    label: "Home",
    name: "Ahmed Magdy",
    lines: ["12 Shadow St, Apt 4", "New Cairo, Cairo 11835"],
    phone: "+20 100 000 0000",
    isDefault: true,
  },
  {
    id: "work",
    label: "Work",
    name: "Ahmed Magdy",
    lines: ["Floor 7, Nile Tower", "Zamalek, Cairo"],
    phone: "+20 100 000 0000",
    isDefault: false,
  },
];

/** Preferred wishlist product slugs from the catalog (matched by includes). */
export const wishlistSeeds: WishlistSeed[] = [
  { slug: "hoodie" },
  { slug: "sweat", forceStatus: "sold_out" },
  { slug: "tee", forceStatus: "low_stock" },
];

export function getOrderByNumber(number: string) {
  const key = number.replace(/^#/, "").toUpperCase();
  return accountOrders.find((o) => o.number.toUpperCase() === key || o.id === key) ?? null;
}

/** Name the backend assigns when sign-up did not collect one. Not a real name. */
export const PLACEHOLDER_ACCOUNT_NAME = "NFR Customer";

/** Splits the account name into first/last. Empty strings when unknown — never demo values. */
export function splitName(name: string | null | undefined) {
  const clean = name?.trim() ?? "";
  if (!clean || clean.toLowerCase() === PLACEHOLDER_ACCOUNT_NAME.toLowerCase()) {
    return { first: "", last: "" };
  }
  const [first = "", ...rest] = clean.split(/\s+/);
  return { first, last: rest.join(" ") };
}

export function firstNameFrom(name: string | null | undefined) {
  return splitName(name).first;
}

/** "Welcome back, Sara" — or plain "Welcome back" when the account has no name yet. */
export function welcomeTitle(name: string | null | undefined) {
  const first = firstNameFrom(name);
  return first ? `Welcome back, ${first}` : "Welcome back";
}
