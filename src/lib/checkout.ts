import { FREE_SHIPPING_THRESHOLD } from "@/data/navigation";
import { formatPrice } from "@/lib/catalog";

export const COD_FEE = 30;
export const PROMO_CODE = "NFR10";
/** Member promo code revealed after login / sign-up (10% off, login-only, one use per account). */
export const MEMBER_PROMO_CODE = "WELCOME10";

/** Extra public 10% promo codes (case-insensitive), live on the backend. */
export const EXTRA_PERCENT_PROMO_CODES = [
  "SEIF10",
  "ESSAM10",
  "BOSHA10",
  "GIMMY10",
  "ABSATAR10",
] as const;

/** True when a code gives the 10% discount in the storefront totals. */
export function isPercentPromo(promo: string | null | undefined) {
  const code = (promo ?? "").trim().toUpperCase();
  return (
    code === PROMO_CODE ||
    code === MEMBER_PROMO_CODE ||
    (EXTRA_PERCENT_PROMO_CODES as readonly string[]).includes(code)
  );
}
export const PROMO_PERCENT = 10;

/** Discount rule returned by the backend for an applied promo code. */
export type PromoRule = { type: string; value: number };

/**
 * Discount amount for an applied promo. Uses the backend rule when known
 * (percentage or fixed); falls back to the legacy local 10% list otherwise.
 */
export function promoDiscount(
  subtotal: number,
  promo: string | null,
  rule?: PromoRule | null,
): number {
  if (!promo) return 0;
  if (rule && Number.isFinite(rule.value) && rule.value > 0) {
    const type = (rule.type || "percentage").toLowerCase();
    if (type === "fixed" || type === "fixed_amount" || type === "amount") {
      return Math.min(rule.value, subtotal);
    }
    return (subtotal * Math.min(rule.value, 100)) / 100;
  }
  return isPercentPromo(promo) ? (subtotal * PROMO_PERCENT) / 100 : 0;
}

export type ShippingMethodId = "normal" | "same_day";
export type PaymentMethodId = "cod" | "instapay";

export type EgyptShippingZone = {
  code: string;
  name: string;
  name_ar: string;
  normal_fee: number;
  normal_eta: string;
  free_shipping_threshold: number | null;
  same_day_enabled: boolean;
  same_day_fee: number | null;
  same_day_eta: string;
  currency: string;
  estimated_days_min: number | null;
  estimated_days_max: number | null;
};

export const DEFAULT_EGYPT_ZONES: EgyptShippingZone[] = [
  { code: "EG-CAI", name: "Cairo", name_ar: "القاهرة", normal_fee: 65, normal_eta: "1–2 business days", free_shipping_threshold: 3500, same_day_enabled: true, same_day_fee: 140, same_day_eta: "Same-day delivery (order before 2 PM)", currency: "EGP", estimated_days_min: 1, estimated_days_max: 2 },
  { code: "EG-GIZ", name: "Giza", name_ar: "الجيزة", normal_fee: 65, normal_eta: "1–2 business days", free_shipping_threshold: 3500, same_day_enabled: true, same_day_fee: 140, same_day_eta: "Same-day delivery (order before 2 PM)", currency: "EGP", estimated_days_min: 1, estimated_days_max: 2 },
  { code: "EG-ALX", name: "Alexandria", name_ar: "الإسكندرية", normal_fee: 80, normal_eta: "2–3 business days", free_shipping_threshold: 3500, same_day_enabled: false, same_day_fee: 180, same_day_eta: "Same-day delivery", currency: "EGP", estimated_days_min: 2, estimated_days_max: 3 },
  { code: "EG-QAL", name: "Qalyubia", name_ar: "القليوبية", normal_fee: 80, normal_eta: "2–3 business days", free_shipping_threshold: 3500, same_day_enabled: false, same_day_fee: 180, same_day_eta: "Same-day delivery", currency: "EGP", estimated_days_min: 2, estimated_days_max: 3 },
  { code: "EG-DAK", name: "Dakahlia", name_ar: "الدقهلية", normal_fee: 85, normal_eta: "2–4 business days", free_shipping_threshold: 3500, same_day_enabled: false, same_day_fee: 200, same_day_eta: "Same-day delivery", currency: "EGP", estimated_days_min: 2, estimated_days_max: 4 },
  { code: "EG-SHR", name: "Sharqia", name_ar: "الشرقية", normal_fee: 85, normal_eta: "2–4 business days", free_shipping_threshold: 3500, same_day_enabled: false, same_day_fee: 200, same_day_eta: "Same-day delivery", currency: "EGP", estimated_days_min: 2, estimated_days_max: 4 },
  { code: "EG-GHB", name: "Gharbia", name_ar: "الغربية", normal_fee: 85, normal_eta: "2–4 business days", free_shipping_threshold: 3500, same_day_enabled: false, same_day_fee: 200, same_day_eta: "Same-day delivery", currency: "EGP", estimated_days_min: 2, estimated_days_max: 4 },
  { code: "EG-MNF", name: "Monufia", name_ar: "المنوفية", normal_fee: 85, normal_eta: "2–4 business days", free_shipping_threshold: 3500, same_day_enabled: false, same_day_fee: 200, same_day_eta: "Same-day delivery", currency: "EGP", estimated_days_min: 2, estimated_days_max: 4 },
  { code: "EG-BEH", name: "Beheira", name_ar: "البحيرة", normal_fee: 85, normal_eta: "2–4 business days", free_shipping_threshold: 3500, same_day_enabled: false, same_day_fee: 200, same_day_eta: "Same-day delivery", currency: "EGP", estimated_days_min: 2, estimated_days_max: 4 },
  { code: "EG-KFS", name: "Kafr El Sheikh", name_ar: "كفر الشيخ", normal_fee: 90, normal_eta: "2–4 business days", free_shipping_threshold: 3500, same_day_enabled: false, same_day_fee: 200, same_day_eta: "Same-day delivery", currency: "EGP", estimated_days_min: 2, estimated_days_max: 4 },
  { code: "EG-DAM", name: "Damietta", name_ar: "دمياط", normal_fee: 90, normal_eta: "2–4 business days", free_shipping_threshold: 3500, same_day_enabled: false, same_day_fee: 200, same_day_eta: "Same-day delivery", currency: "EGP", estimated_days_min: 2, estimated_days_max: 4 },
  { code: "EG-PTS", name: "Port Said", name_ar: "بورسعيد", normal_fee: 90, normal_eta: "2–4 business days", free_shipping_threshold: 3500, same_day_enabled: false, same_day_fee: 200, same_day_eta: "Same-day delivery", currency: "EGP", estimated_days_min: 2, estimated_days_max: 4 },
  { code: "EG-ISM", name: "Ismailia", name_ar: "الإسماعيلية", normal_fee: 90, normal_eta: "2–4 business days", free_shipping_threshold: 3500, same_day_enabled: false, same_day_fee: 200, same_day_eta: "Same-day delivery", currency: "EGP", estimated_days_min: 2, estimated_days_max: 4 },
  { code: "EG-SUE", name: "Suez", name_ar: "السويس", normal_fee: 90, normal_eta: "2–4 business days", free_shipping_threshold: 3500, same_day_enabled: false, same_day_fee: 200, same_day_eta: "Same-day delivery", currency: "EGP", estimated_days_min: 2, estimated_days_max: 4 },
  { code: "EG-FYM", name: "Faiyum", name_ar: "الفيوم", normal_fee: 90, normal_eta: "2–4 business days", free_shipping_threshold: 3500, same_day_enabled: false, same_day_fee: 200, same_day_eta: "Same-day delivery", currency: "EGP", estimated_days_min: 2, estimated_days_max: 4 },
  { code: "EG-BNS", name: "Beni Suef", name_ar: "بني سويف", normal_fee: 90, normal_eta: "2–4 business days", free_shipping_threshold: 3500, same_day_enabled: false, same_day_fee: 200, same_day_eta: "Same-day delivery", currency: "EGP", estimated_days_min: 2, estimated_days_max: 4 },
  { code: "EG-MNY", name: "Minya", name_ar: "المنيا", normal_fee: 100, normal_eta: "3–5 business days", free_shipping_threshold: 3500, same_day_enabled: false, same_day_fee: 250, same_day_eta: "Same-day delivery", currency: "EGP", estimated_days_min: 3, estimated_days_max: 5 },
  { code: "EG-AST", name: "Asyut", name_ar: "أسيوط", normal_fee: 100, normal_eta: "3–5 business days", free_shipping_threshold: 3500, same_day_enabled: false, same_day_fee: 250, same_day_eta: "Same-day delivery", currency: "EGP", estimated_days_min: 3, estimated_days_max: 5 },
  { code: "EG-SHG", name: "Sohag", name_ar: "سوهاج", normal_fee: 105, normal_eta: "3–5 business days", free_shipping_threshold: 3500, same_day_enabled: false, same_day_fee: 250, same_day_eta: "Same-day delivery", currency: "EGP", estimated_days_min: 3, estimated_days_max: 5 },
  { code: "EG-QNA", name: "Qena", name_ar: "قنا", normal_fee: 105, normal_eta: "3–5 business days", free_shipping_threshold: 3500, same_day_enabled: false, same_day_fee: 250, same_day_eta: "Same-day delivery", currency: "EGP", estimated_days_min: 3, estimated_days_max: 5 },
  { code: "EG-LXR", name: "Luxor", name_ar: "الأقصر", normal_fee: 110, normal_eta: "3–5 business days", free_shipping_threshold: 3500, same_day_enabled: false, same_day_fee: 250, same_day_eta: "Same-day delivery", currency: "EGP", estimated_days_min: 3, estimated_days_max: 5 },
  { code: "EG-ASN", name: "Aswan", name_ar: "أسوان", normal_fee: 110, normal_eta: "3–5 business days", free_shipping_threshold: 3500, same_day_enabled: false, same_day_fee: 250, same_day_eta: "Same-day delivery", currency: "EGP", estimated_days_min: 3, estimated_days_max: 5 },
  { code: "EG-RSE", name: "Red Sea", name_ar: "البحر الأحمر", normal_fee: 115, normal_eta: "3–5 business days", free_shipping_threshold: 3500, same_day_enabled: false, same_day_fee: 250, same_day_eta: "Same-day delivery", currency: "EGP", estimated_days_min: 3, estimated_days_max: 5 },
  { code: "EG-MTR", name: "Matrouh", name_ar: "مطروح", normal_fee: 115, normal_eta: "3–5 business days", free_shipping_threshold: 3500, same_day_enabled: false, same_day_fee: 250, same_day_eta: "Same-day delivery", currency: "EGP", estimated_days_min: 3, estimated_days_max: 5 },
  { code: "EG-WAD", name: "New Valley", name_ar: "الوادي الجديد", normal_fee: 120, normal_eta: "3–5 business days", free_shipping_threshold: 3500, same_day_enabled: false, same_day_fee: 250, same_day_eta: "Same-day delivery", currency: "EGP", estimated_days_min: 3, estimated_days_max: 5 },
  { code: "EG-NSI", name: "North Sinai", name_ar: "شمال سيناء", normal_fee: 120, normal_eta: "3–5 business days", free_shipping_threshold: 3500, same_day_enabled: false, same_day_fee: 250, same_day_eta: "Same-day delivery", currency: "EGP", estimated_days_min: 3, estimated_days_max: 5 },
  { code: "EG-SSI", name: "South Sinai", name_ar: "جنوب سيناء", normal_fee: 120, normal_eta: "3–5 business days", free_shipping_threshold: 3500, same_day_enabled: false, same_day_fee: 250, same_day_eta: "Same-day delivery", currency: "EGP", estimated_days_min: 3, estimated_days_max: 5 },
];

export const GOVERNORATES = DEFAULT_EGYPT_ZONES.map((z) => z.name);

export const SHIPPING_METHODS: {
  id: ShippingMethodId;
  label: string;
  detail: string;
  price: number;
}[] = [
  {
    id: "normal",
    label: "Normal Shipping",
    detail: "1–5 business days across Egypt",
    price: 65,
  },
  {
    id: "same_day",
    label: "Premium Same-Day Shipping",
    detail: "Same-day delivery (order before 2 PM)",
    price: 140,
  },
];

export type CheckoutDraft = {
  email: string;
  marketing: boolean;
  guest: boolean;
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
  promoType?: string | null;
  promoValue?: number | null;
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
  shippingMethod: "normal",
  paymentMethod: "cod",
  billingSame: true,
  promo: null,
  cardName: "",
});

export function normalizeShippingMethod(raw?: string): ShippingMethodId {
  if (raw === "same_day" || raw === "same-day") return "same_day";
  return "normal";
}

export function normalizeCheckoutDraft(
  raw: Partial<CheckoutDraft> & {
    firstName?: string;
    lastName?: string;
    shippingMethod?: string;
  },
): CheckoutDraft {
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
    shippingMethod: normalizeShippingMethod(raw.shippingMethod),
    paymentMethod: merged.paymentMethod,
    billingSame: merged.billingSame ?? true,
    promo: merged.promo ?? null,
    promoType: merged.promo ? merged.promoType ?? null : null,
    promoValue:
      merged.promo && typeof merged.promoValue === "number" ? merged.promoValue : null,
    cardName: merged.cardName ?? "",
  };
}

export const CHECKOUT_STORAGE_KEY = "nfr-checkout-draft-v3";

export function findZoneForGovernorate(
  zones: EgyptShippingZone[],
  governorate: string,
): EgyptShippingZone {
  const needle = governorate.trim().toLowerCase();
  const match = zones.find(
    (z) =>
      z.name.toLowerCase() === needle ||
      z.name_ar === governorate.trim() ||
      z.code.toLowerCase() === needle,
  );
  return match ?? zones[0] ?? DEFAULT_EGYPT_ZONES[0];
}

export function zoneNormalPrice(
  zone: EgyptShippingZone,
  afterDiscount: number,
): number {
  const threshold = zone.free_shipping_threshold ?? FREE_SHIPPING_THRESHOLD;
  if (threshold !== null && afterDiscount >= threshold) return 0;
  return zone.normal_fee;
}

export function shippingPriceForZone(
  zone: EgyptShippingZone,
  method: ShippingMethodId,
  subtotal: number,
  promo: string | null,
  rule?: PromoRule | null,
): number {
  const discount = promoDiscount(subtotal, promo, rule);
  const afterDiscount = Math.max(0, subtotal - discount);
  if (method === "same_day" && zone.same_day_enabled) {
    return zone.same_day_fee ?? zone.normal_fee;
  }
  return zoneNormalPrice(zone, afterDiscount);
}

export function shippingPrice(
  method: ShippingMethodId,
  subtotal: number,
  promo: string | null,
  rule?: PromoRule | null,
) {
  return shippingPriceForZone(DEFAULT_EGYPT_ZONES[0], method, subtotal, promo, rule);
}

export function totals(input: {
  subtotal: number;
  shippingMethod: ShippingMethodId;
  paymentMethod: PaymentMethodId;
  promo: string | null;
  zone?: EgyptShippingZone;
  promoRule?: PromoRule | null;
}) {
  const discount = promoDiscount(input.subtotal, input.promo, input.promoRule);
  const shipping = input.zone
    ? shippingPriceForZone(input.zone, input.shippingMethod, input.subtotal, input.promo, input.promoRule)
    : shippingPrice(input.shippingMethod, input.subtotal, input.promo, input.promoRule);
  const codFee = input.paymentMethod === "cod" ? COD_FEE : 0;
  const total = Math.max(0, input.subtotal - discount + shipping + codFee);
  return { discount, shipping, codFee, total };
}

export function money(amount: number, currency = "EGP") {
  return formatPrice(amount, currency);
}
