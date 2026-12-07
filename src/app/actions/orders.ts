"use server";

import { ApiError, apiRequest, catalogBase } from "@/lib/api";

export async function lookupOrder(token: string) {
  const trimmed = token.trim();
  if (!trimmed) return { ok: false as const, message: "Enter a tracking token." };
  try {
    const { data } = await apiRequest<{ data: Record<string, unknown> }>(
      catalogBase(),
      `/orders/track/${encodeURIComponent(trimmed)}`,
    );
    return { ok: true as const, order: data.data };
  } catch (error) {
    return {
      ok: false as const,
      message: error instanceof Error ? error.message : "Unable to track order",
    };
  }
}

export async function uploadPaymentProof(orderId: string, formData: FormData) {
  try {
    await apiRequest(catalogBase(), `/orders/${encodeURIComponent(orderId)}/payment-proof`, {
      method: "POST",
      body: formData,
    });
    return { ok: true as const };
  } catch (error) {
    if (error instanceof ApiError) return { ok: false as const, message: error.message };
    return { ok: false as const, message: "Upload failed" };
  }
}
