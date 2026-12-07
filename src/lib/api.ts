const API_BASE = process.env.NEXT_PUBLIC_API_URL ?? "http://127.0.0.1:8000/api/v1";

type ApiError = { message?: string; code?: string };

async function request<T>(path: string, init: RequestInit = {}): Promise<T> {
  const headers = new Headers(init.headers);
  if (!headers.has("Accept")) headers.set("Accept", "application/json");
  if (init.body && !(init.body instanceof FormData) && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }

  const res = await fetch(`${API_BASE}${path}`, {
    ...init,
    headers,
    credentials: "include",
  });

  const json = await res.json().catch(() => ({}));
  if (!res.ok) {
    const err = json as ApiError;
    throw new Error(err.message || `Request failed (${res.status})`);
  }
  return json as T;
}

export type ShippingAddress = {
  full_name: string;
  phone: string;
  line1: string;
  line2?: string;
  city: string;
  governorate: string;
  area?: string;
  country_code?: string;
};

export const api = {
  health: () => request<{ data: { status: string } }>("/health"),
  products: () => request<{ data: Array<Record<string, unknown>> }>("/products"),
  product: (slug: string) => request<{ data: Record<string, unknown> }>(`/products/${slug}`),
  getCart: () => request<{ data: { id: number; items: Array<Record<string, unknown>> } }>("/cart"),
  addToCart: (variantId: number, quantity = 1) =>
    request("/cart/items", {
      method: "POST",
      body: JSON.stringify({ variant_id: variantId, quantity }),
    }),
  shippingZones: () =>
    request<{ data: Array<{ code: string; name: string; fee: string; currency: string }> }>(
      "/shipping/zones",
    ),
  quote: (payload: Record<string, unknown>) =>
    request<{ data: Record<string, unknown> }>("/checkout/quote", {
      method: "POST",
      body: JSON.stringify(payload),
    }),
  submit: (payload: Record<string, unknown>, idempotencyKey: string) =>
    request<{ data: Record<string, unknown> }>("/checkout/submit", {
      method: "POST",
      headers: { "Idempotency-Key": idempotencyKey },
      body: JSON.stringify(payload),
    }),
  trackOrder: (token: string) =>
    request<{ data: Record<string, unknown> }>(`/orders/track/${encodeURIComponent(token)}`),
  contact: (payload: { name: string; email: string; message: string; subject?: string; inquiry?: string }) =>
    request<{ data: { ok: boolean } }>("/contact", {
      method: "POST",
      body: JSON.stringify(payload),
    }),
  trackEvent: (payload: Record<string, unknown>) =>
    request<{ data: Record<string, unknown> }>("/events", {
      method: "POST",
      body: JSON.stringify(payload),
    }),
  uploadPaymentProof: (orderId: number | string, form: FormData) =>
    request<{ data: Record<string, unknown> }>(`/orders/${orderId}/payment-proof`, {
      method: "POST",
      body: form,
    }),
  csrf: async () => {
    await fetch((process.env.NEXT_PUBLIC_API_ORIGIN ?? "http://127.0.0.1:8000") + "/sanctum/csrf-cookie", {
      credentials: "include",
    });
  },
};

export { API_BASE };
