"use server";

import { ApiError, apiRequest, catalogBase } from "@/lib/api";
import { getProducts } from "@/lib/catalog-data";
import type { Product } from "@/lib/catalog";
import { readToken } from "@/lib/session";
import { UI_ONLY } from "@/lib/ui-mode";
import { wishlistSeeds } from "@/data/account";

export type WishlistEntry = {
  id: string;
  productId: string;
  product: Product;
  status: "ok" | "sold_out" | "low_stock";
};

type ApiWish = {
  id?: number | string;
  product_id?: number | string;
  product_slug?: string;
};

function stockStatus(product: Product): WishlistEntry["status"] {
  const variants = product.variants ?? [];
  if (!variants.length) return "ok";
  if (variants.every((v) => !v.inStock)) return "sold_out";
  if (variants.filter((v) => v.inStock).length === 1) return "low_stock";
  return "ok";
}

export async function listWishlist(): Promise<WishlistEntry[]> {
  const products = await getProducts().catch(() => []);

  if (UI_ONLY) {
    return wishlistSeeds
      .map((seed, index) => {
        const product = products.find(
          (p) => p.slug.includes(seed.slug) || p.name.toLowerCase().includes(seed.slug),
        );
        if (!product) return null;
        return {
          id: `ui-${index}`,
          productId: product.id,
          product,
          status: seed.forceStatus ?? stockStatus(product),
        };
      })
      .filter((row): row is WishlistEntry => row != null);
  }

  const token = await readToken();
  if (!token) return [];

  try {
    const { data } = await apiRequest<{ data?: ApiWish[] }>(catalogBase(), "/wishlist", {
      token,
    });
    const bySlug = new Map(products.map((p) => [p.slug, p]));
    const byId = new Map(products.map((p) => [p.id, p]));

    return (data.data ?? [])
      .map((row) => {
        const product =
          (row.product_slug ? bySlug.get(row.product_slug) : undefined) ??
          byId.get(String(row.product_id ?? ""));
        if (!product) return null;
        return {
          id: String(row.id ?? product.id),
          productId: product.id,
          product,
          status: stockStatus(product),
        };
      })
      .filter((row): row is WishlistEntry => row != null);
  } catch {
    return [];
  }
}

export async function addToWishlist(
  productId: string | number,
): Promise<{ ok: true } | { ok: false; message: string }> {
  if (UI_ONLY) return { ok: true };

  const token = await readToken();
  if (!token) return { ok: false, message: "Sign in to save items." };

  try {
    await apiRequest(catalogBase(), "/wishlist", {
      method: "POST",
      token,
      body: { product_id: Number(productId) },
    });
    return { ok: true };
  } catch (error) {
    return {
      ok: false,
      message: error instanceof ApiError ? error.message : "Could not save item.",
    };
  }
}

export async function removeFromWishlist(
  input: { wishlistId?: string; productId?: string | number },
): Promise<{ ok: true } | { ok: false; message: string }> {
  if (UI_ONLY) return { ok: true };

  const token = await readToken();
  if (!token) return { ok: false, message: "Sign in to manage wishlist." };

  try {
    if (input.wishlistId) {
      await apiRequest(catalogBase(), `/wishlist/${encodeURIComponent(input.wishlistId)}`, {
        method: "DELETE",
        token,
      });
    } else if (input.productId != null) {
      await apiRequest(
        catalogBase(),
        `/wishlist/product/${encodeURIComponent(String(input.productId))}`,
        { method: "DELETE", token },
      );
    } else {
      return { ok: false, message: "Missing wishlist item." };
    }
    return { ok: true };
  } catch (error) {
    return {
      ok: false,
      message: error instanceof ApiError ? error.message : "Could not remove item.",
    };
  }
}
