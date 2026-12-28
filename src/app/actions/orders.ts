"use server";

import { ApiError, apiRequest, catalogBase } from "@/lib/api";
import { accountOrders, type AccountOrder } from "@/data/account";
import { mapApiOrder } from "@/lib/account-orders";
import { readToken } from "@/lib/session";
import { UI_ONLY } from "@/lib/ui-mode";
import { getProducts } from "@/lib/catalog-data";
import { toOrderCatalog, type OrderCatalogProduct } from "@/lib/order-images";

async function orderCatalog(): Promise<OrderCatalogProduct[]> {
  try {
    return toOrderCatalog(await getProducts());
  } catch {
    // The resolver still knows the current NFR products and their images.
    return [];
  }
}

export async function listAccountOrders(): Promise<AccountOrder[]> {
  if (UI_ONLY) return accountOrders;

  const token = await readToken();
  if (!token) return [];

  try {
    const { data } = await apiRequest<{ data?: unknown[] }>(catalogBase(), "/orders", { token });
    return (data.data ?? []).map((row) => mapApiOrder(row as Parameters<typeof mapApiOrder>[0]));
  } catch {
    return [];
  }
}

export async function getAccountOrder(number: string): Promise<AccountOrder | null> {
  const needle = number.replace(/^#/, "").trim().toLowerCase();
  if (!needle) return null;

  if (UI_ONLY) {
    return accountOrders.find((o) => o.number.toLowerCase() === needle) ?? null;
  }

  const token = await readToken();
  if (!token) return null;

  try {
    const list = await listAccountOrders();
    const summary = list.find((o) => o.number.toLowerCase() === needle);
    if (!summary) return null;

    const { data } = await apiRequest<{ data?: unknown }>(
      catalogBase(),
      `/orders/${encodeURIComponent(summary.id)}`,
      { token },
    );
    const order = (data.data ?? data) as Parameters<typeof mapApiOrder>[0];
    return mapApiOrder({ ...order, catalog: await orderCatalog() }, true);
  } catch {
    return null;
  }
}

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
    const [{ data }, catalog] = await Promise.all([
      apiRequest<{ data: Record<string, unknown> }>(
        catalogBase(),
        "/orders/track/" + encodeURIComponent(trimmed),
      ),
      orderCatalog(),
    ]);
    if (!data.data || typeof data.data !== "object" || Array.isArray(data.data)) {
      return { ok: false as const, message: "Order not found." };
    }
    return { ok: true as const, order: { ...data.data, catalog } };
  } catch (error) {
    return {
      ok: false as const,
      message:
        error instanceof ApiError && error.status === 404
          ? "Order not found."
          : error instanceof Error ? error.message : "Unable to track order",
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
    const token = await readToken();
    await apiRequest(catalogBase(), `/orders/${encodeURIComponent(orderId)}/payment-proof`, {
      method: "POST",
      body: formData,
      token,
    });
    return { ok: true as const };
  } catch (error) {
    if (error instanceof ApiError) return { ok: false as const, message: error.message };
    return { ok: false as const, message: "Upload failed" };
  }
}
