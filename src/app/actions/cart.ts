"use server";

import { cookies } from "next/headers";
import { ApiError, apiRequest, catalogBase, GUEST_CART_COOKIE } from "@/lib/api";
import { planCartReconcile, type LocalCartLine, type RemoteCartLine } from "@/lib/catalog";
import { readToken } from "@/lib/session";
import { UI_ONLY } from "@/lib/ui-mode";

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
  init: { method?: string; body?: unknown },
  ctx: CartContext,
) {
  const jar = await cookies();
  const result = await apiRequest<T>(catalogBase(), path, {
    method: init.method,
    body: init.body,
    token: ctx.token,
    guestToken: ctx.guest,
  });
  if (result.guestToken && result.guestToken !== ctx.guest) {
    ctx.guest = result.guestToken;
    jar.set(GUEST_CART_COOKIE, result.guestToken, {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: 60 * 60 * 24 * 30,
    });
  }
  return result.data;
}

/** Keep the Laravel cart aligned with the storefront bag (optimistic localStorage). */
export async function syncRemoteCart(
  lines: LocalCartLine[],
): Promise<{ ok: true } | { ok: false; message: string }> {
  if (UI_ONLY) return { ok: true };

  const ctx: CartContext = {
    token: await readToken(),
    guest: (await cookies()).get(GUEST_CART_COOKIE)?.value ?? null,
  };

  try {
    const current = await laravel<CartResponse>("/cart", { method: "GET" }, ctx);
    const plan = planCartReconcile(lines, linesFromCart(current));

    for (const line of plan.create) {
      await laravel(
        "/cart/items",
        { method: "POST", body: { variant_id: line.variantId, quantity: line.quantity } },
        ctx,
      );
    }
    for (const line of plan.update) {
      await laravel(
        `/cart/items/${line.id}`,
        { method: "PATCH", body: { quantity: line.quantity } },
        ctx,
      );
    }
    for (const id of plan.remove) {
      await laravel(`/cart/items/${id}`, { method: "DELETE" }, ctx);
    }

    return { ok: true };
  } catch (error) {
    return {
      ok: false,
      message: error instanceof ApiError ? error.message : "Could not sync cart.",
    };
  }
}
