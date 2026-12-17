import { FREE_SHIPPING_THRESHOLD } from "@/data/navigation";
import { formatPrice } from "@/lib/catalog";

export const COD_FEE = 30;
export const PROMO_CODE = "NFR10";
export const PROMO_PERCENT = 10;

export type ShippingMethodId = "standard" | "express" | "same-day";
export type PaymentMethodId = "cod" | "instapay";

export const SHIPPING_METHODS: {
  id: ShippingMethodId;
  label: string;
  detail: string;
  price: number;
}[] = [
  {
    id: "standard",
    label: "Standard",
    detail: "3–5 business days",
    price: 0,
  },
  {
    id: "express",
    label: "Express",
    detail: "1–2 business days",
    price: 150,
  },
  {
    id: "same-day",
    label: "Same day — Cairo & Giza",
    detail: "Order by 1 PM (placeholder)",
    price: 120,
  },
];

export type CheckoutDraft = {
  email: string;
  marketing: boolean;
  guest: boolean;
  /** Full customer name — guests only need this + phone to continue. */
  fullName: string;
  line1: string;
  line2: string;
  city: string;
  governorate: string;
  postal: string;
  phone: string;
  country: string;
  saveInfo: boolean;
  shippingMethod: ShippingMethodId;
  paymentMethod: PaymentMethodId;
  billingSame: boolean;
  promo: string | null;
  cardName: string;
};

export const emptyCheckoutDraft = (): CheckoutDraft => ({
  email: "",
  marketing: true,
  guest: true,
  fullName: "",
  line1: "",
  line2: "",
  city: "Cairo",
  governorate: "Cairo",
  postal: "",
  phone: "",
  country: "Egypt",
  saveInfo: false,
  shippingMethod: "standard",
  paymentMethod: "cod",
  billingSame: true,
  promo: null,
  cardName: "",
});

/** Migrate older drafts that stored first/last name separately. */
export function normalizeCheckoutDraft(raw: Partial<CheckoutDraft> & {
  firstName?: string;
  lastName?: string;
}): CheckoutDraft {
  const base = emptyCheckoutDraft();
  const merged = { ...base, ...raw };
  if (!merged.fullName?.trim()) {
    const legacy = [raw.firstName, raw.lastName].filter(Boolean).join(" ").trim();
    if (legacy) merged.fullName = legacy;
  }
  if (merged.paymentMethod !== "cod" && merged.paymentMethod !== "instapay") {
    merged.paymentMethod = "cod";
  }
  return {
    ...base,
    email: merged.email ?? "",
    marketing: merged.marketing ?? true,
    guest: merged.guest ?? true,
    fullName: merged.fullName ?? "",
    line1: merged.line1 ?? "",
    line2: merged.line2 ?? "",
    city: merged.city || "Cairo",
    governorate: merged.governorate || "Cairo",
    postal: merged.postal ?? "",
    phone: merged.phone ?? "",
    country: merged.country || "Egypt",
    saveInfo: merged.saveInfo ?? false,
    shippingMethod: merged.shippingMethod ?? "standard",
    paymentMethod: merged.paymentMethod,
    billingSame: merged.billingSame ?? true,
    promo: merged.promo ?? null,
    cardName: merged.cardName ?? "",
  };
}

export const CHECKOUT_STORAGE_KEY = "nfr-checkout-draft-v3";

export function shippingPrice(
  method: ShippingMethodId,
  subtotal: number,
  promo: string | null,
) {
  const discount = promo === PROMO_CODE ? (subtotal * PROMO_PERCENT) / 100 : 0;
  const afterDiscount = subtotal - discount;
  if (method === "standard" && afterDiscount >= FREE_SHIPPING_THRESHOLD) return 0;
  return SHIPPING_METHODS.find((m) => m.id === method)?.price ?? 0;
}

export function totals(input: {
  subtotal: number;
  shippingMethod: ShippingMethodId;
  paymentMethod: PaymentMethodId;
  promo: string | null;
}) {
  const discount =
    input.promo === PROMO_CODE ? (input.subtotal * PROMO_PERCENT) / 100 : 0;
  const shipping = shippingPrice(
    input.shippingMethod,
    input.subtotal,
    input.promo,
  );
  const codFee = input.paymentMethod === "cod" ? COD_FEE : 0;
  const total = Math.max(0, input.subtotal - discount + shipping + codFee);
  return { discount, shipping, codFee, total };
}

export function money(amount: number, currency = "EGP") {
  return formatPrice(amount, currency);
}

export const GOVERNORATES = [
  "Cairo",
  "Giza",
  "Alexandria",
  "Dakahlia",
  "Sharqia",
  "Qalyubia",
  "Asyut",
  "Sohag",
  "Luxor",
  "Aswan",
] as const;
