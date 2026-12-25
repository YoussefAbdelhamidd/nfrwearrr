"use server";

import { cookies } from "next/headers";
import {
  ApiError,
  apiRequest,
  catalogBase,
  ensureGuestToken,
  GUEST_CART_COOKIE,
  GUEST_CART_COOKIE_OPTIONS,
} from "@/lib/api";
import { planCartReconcile, type RemoteCartLine } from "@/lib/catalog";
import type { ShippingMethodId } from "@/lib/checkout";
import { INSTAPAY_DESTINATION, whatsappProofUrl } from "@/lib/payments";
import { readToken } from "@/lib/session";
import { UI_ONLY } from "@/lib/ui-mode";

export type CheckoutLine = {
  variantId: number;
  quantity: number;
  name?: string;
};

export type CheckoutAddress = {
  full_name: string;
  phone: string;
  line1: string;
  line2?: string;
  city: string;
  governorate: string;
  area?: string;
  country_code?: string;
};

export type CheckoutResult =
  | {
      ok: true;
      orderNumber: string;
      trackingToken: string;
      message: string;
      whatsappUrl?: string;
      instapayDestination?: string;
    }
  | { ok: false; message: string };

type CartResponse = {
  data?: {
    items?: Array<{ id?: number; variant_id?: number; quantity?: number }>;
  };
};

type CartContext = { token: string | null; guest: string | null };

function linesFromCart(body: CartResponse): RemoteCartLine[] {
  const items = body.data?.items ?? [];
  return items
    .map((item) => ({
      id: Number(item.id),
      variant_id: Number(item.variant_id),
      quantity: Number(item.quantity),
    }))
    .filter((item) => Number.isFinite(item.id) && Number.isFinite(item.variant_id));
}

async function laravel<T>(
  path: string,
  init: { method?: string; body?: unknown; headers?: HeadersInit },
  ctx: CartContext,
) {
  const jar = await cookies();
  try {
    const result = await apiRequest<T>(catalogBase(), path, {
      method: init.method,
      body: init.body,
      headers: init.headers,
      token: ctx.token,
      guestToken: ctx.guest,
    });
    if (result.guestToken && result.guestToken !== ctx.guest) {
      ctx.guest = result.guestToken;
      jar.set(GUEST_CART_COOKIE, result.guestToken, GUEST_CART_COOKIE_OPTIONS);
    }
    return result.data;
  } catch (error) {
    if (error instanceof ApiError) throw error;
    throw new ApiError("Could not reach checkout.", 502);
  }
}

export async function placeOrder(input: {
  items: CheckoutLine[];
  shipping: CheckoutAddress;
  shippingTier?: ShippingMethodId;
  email?: string;
  paymentMethod: "cod" | "instapay";
  idempotencyKey: string;
  promoCode?: string | null;
  attribution?: Record<string, unknown>;
}): Promise<CheckoutResult> {
  if (!input.items.length) return { ok: false, message: "Your bag is empty." };
  if (input.items.some((item) => !item.variantId)) {
    return { ok: false, message: "An item is missing its variant. Remove it and add it again." };
  }
  if (
    !input.shipping.full_name.trim() ||
    !input.shipping.phone.trim() ||
    !input.shipping.line1.trim()
  ) {
    return { ok: false, message: "Please complete name, phone, and address line." };
  }
  if (!input.idempotencyKey) return { ok: false, message: "Missing checkout attempt id." };

  const shippingTier: ShippingMethodId =
    input.shippingTier === "same_day" ? "same_day" : "normal";

  if (UI_ONLY) {
    const n = 10000 + Math.floor(Math.random() * 89999);
    const orderNumber = `NFR-${n}`;
    const trackingToken = `ui-${input.idempotencyKey.slice(0, 12)}`;
    if (input.paymentMethod === "instapay") {
      return {
        ok: true,
        orderNumber,
        trackingToken,
        message: `Order ${orderNumber} placed. Pay via InstaPay, then send proof on WhatsApp.`,
        whatsappUrl: whatsappProofUrl(orderNumber),
        instapayDestination: INSTAPAY_DESTINATION,
      };
    }
    return {
      ok: true,
      orderNumber,
      trackingToken,
      message: `Order ${orderNumber} placed (COD).`,
    };
  }

  const ctx: CartContext = {
    token: await readToken(),
    guest: (await cookies()).get(GUEST_CART_COOKIE)?.value ?? null,
  };
  {
    // Persist a stable guest token so add-to-bag, cart sync, quote and submit
    // all resolve the SAME Laravel guest cart (otherwise quote sees an empty cart).
    const stable = ensureGuestToken(ctx.guest);
    if (stable !== ctx.guest) {
      ctx.guest = stable;
      (await cookies()).set(GUEST_CART_COOKIE, stable, GUEST_CART_COOKIE_OPTIONS);
    }
  }

  try {
    const current = await laravel<CartResponse>("/cart", { method: "GET" }, ctx);
    const plan = planCartReconcile(
      input.items.map((item) => ({ variantId: item.variantId, quantity: item.quantity })),
      linesFromCart(current),
    );

    for (const line of plan.create) {
      await laravel(
        "/cart/items",
        {
          method: "POST",
          body: { variant_id: line.variantId, quantity: line.quantity },
        },
        ctx,
      );
    }
    for (const line of plan.update) {
      await laravel(
        `/cart/items/${line.id}`,
        {
          method: "PATCH",
          body: { quantity: line.quantity },
        },
        ctx,
      );
    }
    for (const id of plan.remove) {
      await laravel(`/cart/items/${id}`, { method: "DELETE" }, ctx);
    }

    const quote = await laravel<{ data?: { quote_id?: string } }>(
      "/checkout/quote",
      {
        method: "POST",
        body: {
          shipping_tier: shippingTier,
          shipping: {
            ...input.shipping,
            country_code: input.shipping.country_code || "EG",
          },
          promo_code: input.promoCode || undefined,
        },
      },
      ctx,
    );

    const quoteId = quote.data?.quote_id;
    if (!quoteId) return { ok: false, message: "Checkout quote did not return an id." };

    const order = await laravel<{
      data?: {
        order_number?: string;
        tracking_token?: string;
        next_action?: { type?: string };
      };
    }>(
      "/checkout/submit",
      {
        method: "POST",
        headers: { "Idempotency-Key": input.idempotencyKey },
        body: {
          quote_id: quoteId,
          payment_method: input.paymentMethod,
          customer: input.email?.trim() ? { email: input.email.trim() } : {},
          attribution: input.attribution ?? {},
        },
      },
      ctx,
    );

    try {
      const remaining = await laravel<CartResponse>("/cart", { method: "GET" }, ctx);
      for (const line of linesFromCart(remaining)) {
        await laravel(`/cart/items/${line.id}`, { method: "DELETE" }, ctx);
      }
    } catch {
      // The order is already placed. A leftover open cart must not fail the confirmation.
    }

    const orderNumber = String(order.data?.order_number ?? "");
    const trackingToken = String(order.data?.tracking_token ?? "");
    const nextType = order.data?.next_action?.type;
    const needsProof =
      input.paymentMethod === "instapay" ||
      nextType === "upload_proof" ||
      nextType === "whatsapp_proof";
    if (needsProof) {
      return {
        ok: true,
        orderNumber,
        trackingToken,
        message: `Order ${orderNumber} placed. Pay via InstaPay to ${INSTAPAY_DESTINATION}, then send the screenshot on WhatsApp.`,
        whatsappUrl: whatsappProofUrl(orderNumber),
        instapayDestination: INSTAPAY_DESTINATION,
      };
    }
    return {
      ok: true,
      orderNumber,
      trackingToken,
      message: `Order ${orderNumber} placed (COD).`,
    };
  } catch (error) {
    return { ok: false, message: error instanceof Error ? error.message : "Checkout failed" };
  }
}
