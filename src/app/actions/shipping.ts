"use server";

import { ApiError, apiRequest, catalogBase } from "@/lib/api";
import {
  DEFAULT_EGYPT_ZONES,
  findZoneForGovernorate,
  type EgyptShippingZone,
  type ShippingMethodId,
} from "@/lib/checkout";
import { UI_ONLY } from "@/lib/ui-mode";
import { readToken } from "@/lib/session";

export type ShippingZone = EgyptShippingZone;

export type ShippingQuote = {
  zone_code: string;
  zone_name: string;
  zone_name_ar: string | null;
  shipping_tier: ShippingMethodId;
  fee: number;
  normal_fee: number;
  normal_eta: string;
  free_shipping_threshold: number | null;
  same_day_enabled: boolean;
  same_day_fee: number | null;
  same_day_eta: string;
  currency: string;
};

export async function listShippingZones(): Promise<ShippingZone[]> {
  if (UI_ONLY) {
    return DEFAULT_EGYPT_ZONES;
  }

  try {
    const { data } = await apiRequest<{
      data?: Array<{
        code?: string;
        name?: string;
        name_ar?: string | null;
        fee?: string | number;
        normal_fee?: string | number;
        normal_eta?: string | null;
        free_shipping_threshold?: string | number | null;
        same_day_enabled?: boolean;
        same_day_fee?: string | number | null;
        same_day_eta?: string | null;
        currency?: string;
        estimated_days_min?: number | null;
        estimated_days_max?: number | null;
      }>;
    }>(catalogBase(), "/shipping/zones");

    const parsed = (data.data ?? [])
      .filter((zone) => zone.code && zone.name)
      .map((zone) => {
        const fallback = DEFAULT_EGYPT_ZONES.find(
          (z) =>
            z.code.toLowerCase() === String(zone.code).toLowerCase() ||
            z.name.toLowerCase() === String(zone.name).toLowerCase(),
        );
        return {
          code: String(zone.code),
          name: String(zone.name),
          name_ar: zone.name_ar || fallback?.name_ar || String(zone.name),
          normal_fee: Number(zone.normal_fee ?? zone.fee ?? fallback?.normal_fee ?? 80),
          normal_eta:
            zone.normal_eta ||
            (zone.estimated_days_min && zone.estimated_days_max
              ? `${zone.estimated_days_min}–${zone.estimated_days_max} business days`
              : fallback?.normal_eta || "2–4 business days"),
          free_shipping_threshold:
            zone.free_shipping_threshold !== undefined && zone.free_shipping_threshold !== null
              ? Number(zone.free_shipping_threshold)
              : null,
          same_day_enabled: Boolean(zone.same_day_enabled),
          same_day_fee:
            zone.same_day_fee !== undefined && zone.same_day_fee !== null
              ? Number(zone.same_day_fee)
              : fallback?.same_day_fee ?? null,
          same_day_eta: zone.same_day_eta || fallback?.same_day_eta || "Same-day delivery",
          currency: zone.currency || "EGP",
          estimated_days_min: zone.estimated_days_min ?? fallback?.estimated_days_min ?? null,
          estimated_days_max: zone.estimated_days_max ?? fallback?.estimated_days_max ?? null,
        };
      });

    return parsed.length > 0 ? parsed : DEFAULT_EGYPT_ZONES;
  } catch {
    return DEFAULT_EGYPT_ZONES;
  }
}

export async function quoteShipping(input: {
  governorate: string;
  city?: string;
  area?: string;
  line1?: string;
  shipping_tier?: ShippingMethodId;
  subtotal?: number;
}): Promise<{ ok: true; quote: ShippingQuote } | { ok: false; message: string }> {
  const tier: ShippingMethodId = input.shipping_tier === "same_day" ? "same_day" : "normal";

  if (UI_ONLY) {
    const match = findZoneForGovernorate(DEFAULT_EGYPT_ZONES, input.governorate);
    if (tier === "same_day" && !match.same_day_enabled) {
      return { ok: false, message: "Same-day shipping is not available for this governorate." };
    }
    const afterSub = input.subtotal ?? 0;
    const normalFee =
      match.free_shipping_threshold !== null && afterSub >= match.free_shipping_threshold
        ? 0
        : match.normal_fee;
    const fee = tier === "same_day" ? (match.same_day_fee ?? match.normal_fee) : normalFee;
    return {
      ok: true,
      quote: {
        zone_code: match.code,
        zone_name: match.name,
        zone_name_ar: match.name_ar,
        shipping_tier: tier,
        fee,
        normal_fee: normalFee,
        normal_eta: match.normal_eta,
        free_shipping_threshold: match.free_shipping_threshold,
        same_day_enabled: match.same_day_enabled,
        same_day_fee: match.same_day_fee,
        same_day_eta: match.same_day_eta,
        currency: match.currency,
      },
    };
  }

  try {
    const { data } = await apiRequest<{
      data?: {
        zone_code?: string;
        zone_name?: string;
        zone_name_ar?: string | null;
        shipping_tier?: string;
        fee?: string | number;
        normal_fee?: string | number;
        normal_eta?: string | null;
        free_shipping_threshold?: string | number | null;
        same_day_enabled?: boolean;
        same_day_fee?: string | number | null;
        same_day_eta?: string | null;
        currency?: string;
      };
    }>(catalogBase(), "/shipping/quote", {
      method: "POST",
      body: {
        governorate: input.governorate,
        city: input.city,
        area: input.area,
        line1: input.line1,
        shipping_tier: tier,
        subtotal: input.subtotal,
      },
    });

    if (!data.data?.zone_code) {
      return { ok: false, message: "No shipping zone for that area." };
    }

    return {
      ok: true,
      quote: {
        zone_code: String(data.data.zone_code),
        zone_name: String(data.data.zone_name ?? data.data.zone_code),
        zone_name_ar: data.data.zone_name_ar ?? null,
        shipping_tier: data.data.shipping_tier === "same_day" ? "same_day" : "normal",
        fee: Number(data.data.fee ?? 0),
        normal_fee: Number(data.data.normal_fee ?? data.data.fee ?? 0),
        normal_eta: data.data.normal_eta || "2–4 business days",
        free_shipping_threshold:
          data.data.free_shipping_threshold != null
            ? Number(data.data.free_shipping_threshold)
            : null,
        same_day_enabled: Boolean(data.data.same_day_enabled),
        same_day_fee:
          data.data.same_day_fee != null ? Number(data.data.same_day_fee) : null,
        same_day_eta: data.data.same_day_eta || "Same-day delivery",
        currency: data.data.currency || "EGP",
      },
    };
  } catch (error) {
    return {
      ok: false,
      message: error instanceof ApiError ? error.message : "Could not quote shipping.",
    };
  }
}

const PROMO_MESSAGES_AR: Record<string, string> = {
  "Please log in to use this promo code.":
    "يرجى تسجيل الدخول لاستخدام كود الخصم هذا.",
  "You have already used this promo code.":
    "لقد استخدمت كود الخصم هذا من قبل.",
  "Invalid code.": "كود الخصم غير صحيح.",
  "Code not recognized": "كود الخصم غير صحيح.",
  "Enter a promo code.": "أدخل كود الخصم.",
  "Cart does not meet promotion minimum spend.":
    "السلة لا تحقق الحد الأدنى للإنفاق لهذا الكود.",
};

function localizePromoMessage(message: string, lang?: string) {
  if (lang !== "ar") return message;
  return PROMO_MESSAGES_AR[message] ?? message;
}

/**
 * Validates a promo code against the Laravel backend, forwarding the signed-in
 * customer's Bearer token so login-only / one-per-customer codes are enforced.
 */
export async function validatePromoCode(
  code: string,
  lang?: string,
): Promise<
  | { ok: true; code: string; type: string; value: number }
  | { ok: false; message: string }
> {
  const trimmed = code.trim();
  if (!trimmed)
    return { ok: false, message: localizePromoMessage("Enter a promo code.", lang) };

  if (UI_ONLY) {
    if (trimmed.toUpperCase() !== "NFR10") {
      return { ok: false, message: localizePromoMessage("Code not recognized", lang) };
    }
    return { ok: true, code: "NFR10", type: "percent", value: 10 };
  }

  try {
    const token = await readToken();
    const { data } = await apiRequest<{
      data?: { code?: string; type?: string; value?: string | number };
    }>(catalogBase(), "/promotions/validate", {
      method: "POST",
      body: { code: trimmed },
      token,
    });

    if (!data.data?.code)
      return { ok: false, message: localizePromoMessage("Code not recognized", lang) };

    return {
      ok: true,
      code: String(data.data.code),
      type: String(data.data.type ?? "percentage"),
      value: Number(data.data.value ?? 0),
    };
  } catch (error) {
    const message =
      error instanceof ApiError ? error.message : "Code not recognized";
    return { ok: false, message: localizePromoMessage(message, lang) };
  }
}
