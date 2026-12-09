"use server";

import { ApiError, apiRequest, catalogBase } from "@/lib/api";
import { accountOrders } from "@/data/account";
import { UI_ONLY } from "@/lib/ui-mode";

export async function lookupOrder(token: string) {
  const trimmed = token.trim();
  if (!trimmed) return { ok: false as const, message: "Enter a tracking token." };

  if (UI_ONLY) {
    const match =
      accountOrders.find(
        (o) =>
          o.number.toLowerCase() === trimmed.toLowerCase().replace(/^#/, "") ||
          o.id === trimmed ||
          trimmed.toLowerCase().includes(o.number.toLowerCase()),
      ) ?? accountOrders[0];

    return {
      ok: true as const,
      order: {
        id: match.id,
        order_number: match.number,
        status: match.status,
        payment: {
          method: match.paymentMethod,
          status: match.status === "delivered" ? "paid" : "pending",
        },
        shipping_address: match.shippingAddress,
        items: match.items,
        total: match.total,
        currency: match.currency,
        tracking_token: trimmed,
      },
    };
  }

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
  if (UI_ONLY) {
    void orderId;
    void formData;
    await new Promise((r) => setTimeout(r, 400));
    return { ok: true as const };
  }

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
