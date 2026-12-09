"use server";

import { revalidateTag } from "next/cache";
import { redirect, unstable_rethrow } from "next/navigation";
import { ApiError, apiRequest, authBase } from "@/lib/api";
import { mapProduct, mapProducts, type Product } from "@/lib/catalog";
import { adminGate } from "@/lib/auth";
import { getCurrentUser, readToken } from "@/lib/session";
import { staticProducts } from "@/data/products";
import { UI_ONLY } from "@/lib/ui-mode";

export type AdminProductInput = {
  name: string;
  slug: string;
  eyebrow?: string;
  description?: string;
  care_instructions?: string;
  status?: string;
  is_featured?: boolean;
  is_new?: boolean;
};

async function adminToken() {
  const user = await getCurrentUser();
  const gate = adminGate(user);
  if (gate !== "ok") {
    throw new ApiError(gate === "anonymous" ? "Sign in required." : "Admin access required.", gate === "anonymous" ? 401 : 403);
  }
  const token = await readToken();
  if (!token) throw new ApiError("Sign in required.", 401);
  return token;
}

function unwrapList(body: unknown) {
  if (Array.isArray(body)) return body;
  if (!body || typeof body !== "object") return [];
  const data = (body as { data?: unknown }).data;
  if (Array.isArray(data)) return data;
  if (data && typeof data === "object" && Array.isArray((data as { data?: unknown }).data)) {
    return (data as { data: unknown[] }).data;
  }
  return [];
}

export async function listAdminProducts(): Promise<Product[]> {
  await adminToken();
  if (UI_ONLY) return staticProducts;

  const token = await readToken();
  const { data } = await apiRequest<unknown>(authBase(), "/admin/products", { token });
  const mapped = mapProducts(unwrapList(data));
  if (mapped.length > 0) return mapped;
  const single = mapProduct(data);
  return single ? [single] : [];
}

export async function getAdminProduct(id: string): Promise<Product | null> {
  await adminToken();
  if (UI_ONLY) {
    return (
      staticProducts.find((p) => p.id === id || p.slug === id) ?? null
    );
  }

  const token = await readToken();
  try {
    const { data } = await apiRequest<{ data?: unknown }>(
      authBase(),
      `/admin/products/${encodeURIComponent(id)}`,
      { token },
    );
    return mapProduct((data as { data?: unknown }).data ?? data);
  } catch (error) {
    if (error instanceof ApiError && error.status === 404) return null;
    throw error;
  }
}

function inputFromForm(formData: FormData): AdminProductInput {
  return {
    name: String(formData.get("name") ?? "").trim(),
    slug: String(formData.get("slug") ?? "").trim(),
    eyebrow: String(formData.get("eyebrow") ?? "").trim(),
    description: String(formData.get("description") ?? "").trim(),
    care_instructions: String(formData.get("care_instructions") ?? "").trim(),
    status: String(formData.get("status") ?? "published").trim() || "published",
    is_featured: formData.get("is_featured") === "on",
    is_new: formData.get("is_new") === "on",
  };
}

export async function createAdminProduct(_prev: { message?: string }, formData: FormData) {
  try {
    await adminToken();
    const body = inputFromForm(formData);
    if (!body.name || !body.slug) return { message: "Name and slug are required." };
    if (UI_ONLY) {
      return { message: "UI-only mode — product create is simulated (not persisted)." };
    }
    const token = await readToken();
    const { data } = await apiRequest<{ data?: { id?: string | number }; id?: string | number }>(
      authBase(),
      "/admin/products",
      { method: "POST", token, body },
    );
    revalidateTag("products", "max");
    const record = data.data ?? data;
    const id =
      record && typeof record === "object" && "id" in record
        ? String(record.id ?? "")
        : "";
    redirect(id ? `/admin/products/${id}` : "/admin");
  } catch (error) {
    unstable_rethrow(error);
    return {
      message: error instanceof Error ? error.message : "Could not create the product.",
    };
  }
}

export async function updateAdminProduct(
  id: string,
  _prev: { message?: string },
  formData: FormData,
) {
  try {
    await adminToken();
    const body = inputFromForm(formData);
    if (!body.name || !body.slug) return { message: "Name and slug are required." };
    if (UI_ONLY) {
      void id;
      return { message: "UI-only mode — save simulated (not persisted)." };
    }
    const token = await readToken();
    await apiRequest(authBase(), `/admin/products/${encodeURIComponent(id)}`, {
      method: "PATCH",
      token,
      body,
    });
    revalidateTag("products", "max");
    return { message: "Saved." };
  } catch (error) {
    return { message: error instanceof Error ? error.message : "Could not save the product." };
  }
}

export async function deleteAdminProduct(id: string, formData: FormData) {
  void formData;
  await adminToken();
  if (UI_ONLY) {
    void id;
    redirect("/admin");
  }
  const token = await readToken();
  await apiRequest(authBase(), `/admin/products/${encodeURIComponent(id)}`, {
    method: "DELETE",
    token,
  });
  revalidateTag("products", "max");
  redirect("/admin");
}
