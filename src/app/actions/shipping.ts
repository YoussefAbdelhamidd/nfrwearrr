"use server";

import { ApiError, apiRequest, catalogBase } from "@/lib/api";
import { UI_ONLY } from "@/lib/ui-mode";

export type ShippingZone = {
  code: string;
  name: string;
  fee: number;
  currency: string;
  estimated_days_min: number | null;
  estimated_days_max: number | null;
};

export type ShippingQuote = {
  zone_code: string;
  zone_name: string;
  fee: number;
  currency: string;
};

export async function listShippingZones(): Promise<ShippingZone[]> {
  if (UI_ONLY) {
    return [
      {
        code: "CAI",
        name: "Cairo & Giza",
        fee: 60,
        currency: "EGP",
        estimated_days_min: 1,
        estimated_days_max: 3,
      },
      {
        code: "ALX",
        name: "Alexandria",
        fee: 75,
        currency: "EGP",
        estimated_days_min: 2,
        estimated_days_max: 4,
      },
      {
        code: "EG-OTHER",
        name: "Other governorates",
        fee: 100,
        currency: "EGP",
        estimated_days_min: 3,
        estimated_days_max: 7,
      },
    ];
  }

  try {
    const { data } = await apiRequest<{
      data?: Array<{
        code?: string;
        name?: string;
        fee?: string | number;
        currency?: string;
        estimated_days_min?: number | null;
        estimated_days_max?: number | null;
      }>;
    }>(catalogBase(), "/shipping/zones");

    return (data.data ?? [])
      .filter((zone) => zone.code && zone.name)
      .map((zone) => ({
        code: String(zone.code),
        name: String(zone.name),
        fee: Number(zone.fee ?? 0),
        currency: zone.currency || "EGP",
        estimated_days_min: zone.estimated_days_min ?? null,
        estimated_days_max: zone.estimated_days_max ?? null,
      }));
  } catch {
    return [];
  }
}

export async function quoteShipping(input: {
  governorate: string;
  area?: string;
}): Promise<{ ok: true; quote: ShippingQuote } | { ok: false; message: string }> {
  if (UI_ONLY) {
    const zones = await listShippingZones();
    const match =
      zones.find((zone) =>
        zone.name.toLowerCase().includes(input.governorate.toLowerCase().slice(0, 4)),
      ) ?? zones[0];
    return {
      ok: true,
      quote: {
        zone_code: match.code,
        zone_name: match.name,
        fee: match.fee,
        currency: match.currency,
      },
    };
  }

  try {
    const { data } = await apiRequest<{
      data?: {
        zone_code?: string;
        zone_name?: string;
        fee?: string | number;
        currency?: string;
      };
    }>(catalogBase(), "/shipping/quote", {
      method: "POST",
      body: input,
    });

    if (!data.data?.zone_code) {
      return { ok: false, message: "No shipping zone for that area." };
    }

    return {
      ok: true,
      quote: {
        zone_code: String(data.data.zone_code),
        zone_name: String(data.data.zone_name ?? data.data.zone_code),
        fee: Number(data.data.fee ?? 0),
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

export async function validatePromoCode(
  code: string,
): Promise<
  | { ok: true; code: string; type: string; value: number }
  | { ok: false; message: string }
> {
  const trimmed = code.trim();
  if (!trimmed) return { ok: false, message: "Enter a promo code." };

  if (UI_ONLY) {
    if (trimmed.toUpperCase() !== "NFR10") {
      return { ok: false, message: "Code not recognized" };
    }
    return { ok: true, code: "NFR10", type: "percent", value: 10 };
  }

  try {
    const { data } = await apiRequest<{
      data?: { code?: string; type?: string; value?: string | number };
    }>(catalogBase(), "/promotions/validate", {
      method: "POST",
      body: { code: trimmed },
    });

    if (!data.data?.code) return { ok: false, message: "Code not recognized" };

    return {
      ok: true,
      code: String(data.data.code),
      type: String(data.data.type ?? "percent"),
      value: Number(data.data.value ?? 0),
    };
  } catch (error) {
    return {
      ok: false,
      message: error instanceof ApiError ? error.message : "Code not recognized",
    };
  }
}
