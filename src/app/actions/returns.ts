"use server";

import { ApiError, apiRequest, catalogBase } from "@/lib/api";
import { readToken } from "@/lib/session";
import { UI_ONLY } from "@/lib/ui-mode";

export async function requestReturn(input: {
  orderId: string | number;
  reasonCode?: string;
  reasonNote?: string;
  items: { order_item_id: number; quantity: number }[];
}): Promise<{ ok: true; id: string; status: string } | { ok: false; message: string }> {
  if (!input.items.length) {
    return { ok: false, message: "Select at least one item to return." };
  }

  if (UI_ONLY) {
    return { ok: true, id: `ui-${Date.now()}`, status: "requested" };
  }

  const token = await readToken();
  if (!token) return { ok: false, message: "Sign in to request a return." };

  try {
    const { data } = await apiRequest<{
      data?: { id?: string | number; status?: string };
    }>(catalogBase(), `/orders/${encodeURIComponent(String(input.orderId))}/returns`, {
      method: "POST",
      token,
      body: {
        reason_code: input.reasonCode || "change_of_mind",
        reason_note: input.reasonNote || undefined,
        items: input.items,
      },
    });

    return {
      ok: true,
      id: String(data.data?.id ?? ""),
      status: String(data.data?.status ?? "requested"),
    };
  } catch (error) {
    return {
      ok: false,
      message: error instanceof ApiError ? error.message : "Could not open a return.",
    };
  }
}
