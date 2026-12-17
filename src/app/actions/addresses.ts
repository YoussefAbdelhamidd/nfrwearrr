"use server";

import { ApiError, apiRequest, catalogBase } from "@/lib/api";
import { accountAddresses, type AccountAddress } from "@/data/account";
import { readToken } from "@/lib/session";
import { UI_ONLY } from "@/lib/ui-mode";

export type AddressInput = {
  label?: string;
  full_name: string;
  phone: string;
  line1: string;
  line2?: string;
  city: string;
  governorate: string;
  area?: string;
  postal_code?: string;
  country_code?: string;
  is_default?: boolean;
};

type ApiAddress = {
  id?: number | string;
  label?: string | null;
  full_name?: string;
  phone?: string;
  line1?: string;
  line2?: string | null;
  city?: string;
  governorate?: string;
  area?: string | null;
  postal_code?: string | null;
  is_default?: boolean;
};

function mapAddress(raw: ApiAddress): AccountAddress {
  const lines = [raw.line1, raw.line2, [raw.area, raw.city, raw.governorate].filter(Boolean).join(", ")]
    .map((line) => (line ?? "").trim())
    .filter(Boolean);

  return {
    id: String(raw.id ?? ""),
    label: (raw.label && raw.label.trim()) || "Address",
    name: raw.full_name ?? "",
    lines,
    phone: raw.phone ?? "",
    isDefault: Boolean(raw.is_default),
  };
}

export type CheckoutShippingDefaults = {
  fullName: string;
  phone: string;
  line1: string;
  line2: string;
  city: string;
  governorate: string;
  postal: string;
};

export async function listAddresses(): Promise<AccountAddress[]> {
  if (UI_ONLY) return accountAddresses;

  const token = await readToken();
  if (!token) return [];

  try {
    const { data } = await apiRequest<{ data?: ApiAddress[] }>(catalogBase(), "/addresses", {
      token,
    });
    return (data.data ?? []).map(mapAddress);
  } catch {
    return [];
  }
}

/** Default saved address fields for signed-in checkout prefills. */
export async function getDefaultShippingAddress(): Promise<CheckoutShippingDefaults | null> {
  if (UI_ONLY) {
    const seed = accountAddresses.find((a) => a.isDefault) ?? accountAddresses[0];
    if (!seed) return null;
    return {
      fullName: seed.name,
      phone: seed.phone,
      line1: seed.lines[0] ?? "",
      line2: seed.lines[1] ?? "",
      city: "Cairo",
      governorate: "Cairo",
      postal: "",
    };
  }

  const token = await readToken();
  if (!token) return null;

  try {
    const { data } = await apiRequest<{ data?: ApiAddress[] }>(catalogBase(), "/addresses", {
      token,
    });
    const rows = data.data ?? [];
    const preferred = rows.find((row) => row.is_default) ?? rows[0];
    if (!preferred) return null;

    return {
      fullName: preferred.full_name?.trim() || "",
      phone: preferred.phone?.trim() || "",
      line1: preferred.line1?.trim() || "",
      line2: preferred.line2?.trim() || "",
      city: preferred.city?.trim() || "Cairo",
      governorate: preferred.governorate?.trim() || "Cairo",
      postal: preferred.postal_code?.trim() || preferred.area?.trim() || "",
    };
  } catch {
    return null;
  }
}

export async function createAddress(
  input: AddressInput,
): Promise<{ ok: true; address: AccountAddress } | { ok: false; message: string }> {
  if (UI_ONLY) {
    const id = `addr-${Date.now()}`;
    return {
      ok: true,
      address: {
        id,
        label: input.label?.trim() || "New",
        name: input.full_name,
        lines: [
          input.line1,
          input.line2,
          [input.area, input.city, input.governorate].filter(Boolean).join(", "),
        ].filter(Boolean) as string[],
        phone: input.phone,
        isDefault: Boolean(input.is_default),
      },
    };
  }

  const token = await readToken();
  if (!token) return { ok: false, message: "Sign in to save addresses." };

  try {
    const { data } = await apiRequest<{ data: ApiAddress }>(catalogBase(), "/addresses", {
      method: "POST",
      token,
      body: {
        ...input,
        country_code: input.country_code || "EG",
      },
    });
    return { ok: true, address: mapAddress(data.data) };
  } catch (error) {
    return {
      ok: false,
      message: error instanceof ApiError ? error.message : "Could not save address.",
    };
  }
}

export async function updateAddress(
  id: string,
  input: AddressInput,
): Promise<{ ok: true; address: AccountAddress } | { ok: false; message: string }> {
  if (UI_ONLY) {
    return {
      ok: true,
      address: {
        id,
        label: input.label?.trim() || "Address",
        name: input.full_name,
        lines: [
          input.line1,
          input.line2,
          [input.area, input.city, input.governorate].filter(Boolean).join(", "),
        ].filter(Boolean) as string[],
        phone: input.phone,
        isDefault: Boolean(input.is_default),
      },
    };
  }

  const token = await readToken();
  if (!token) return { ok: false, message: "Sign in to update addresses." };

  try {
    const { data } = await apiRequest<{ data: ApiAddress }>(
      catalogBase(),
      `/addresses/${encodeURIComponent(id)}`,
      {
        method: "PATCH",
        token,
        body: {
          ...input,
          country_code: input.country_code || "EG",
        },
      },
    );
    return { ok: true, address: mapAddress(data.data) };
  } catch (error) {
    return {
      ok: false,
      message: error instanceof ApiError ? error.message : "Could not update address.",
    };
  }
}

export async function deleteAddress(
  id: string,
): Promise<{ ok: true } | { ok: false; message: string }> {
  if (UI_ONLY) return { ok: true };

  const token = await readToken();
  if (!token) return { ok: false, message: "Sign in to manage addresses." };

  try {
    await apiRequest(catalogBase(), `/addresses/${encodeURIComponent(id)}`, {
      method: "DELETE",
      token,
    });
    return { ok: true };
  } catch (error) {
    return {
      ok: false,
      message: error instanceof ApiError ? error.message : "Could not delete address.",
    };
  }
}

export async function setDefaultAddress(
  id: string,
  current: AccountAddress[],
): Promise<{ ok: true; addresses: AccountAddress[] } | { ok: false; message: string }> {
  const target = current.find((row) => row.id === id);
  if (!target) return { ok: false, message: "Address not found." };

  if (UI_ONLY) {
    return {
      ok: true,
      addresses: current.map((row) => ({ ...row, isDefault: row.id === id })),
    };
  }

  const [line1 = "", ...rest] = target.lines;
  const location = rest[rest.length - 1] ?? "";
  const parts = location.split(",").map((part) => part.trim());
  const updated = await updateAddress(id, {
    label: target.label,
    full_name: target.name,
    phone: target.phone,
    line1,
    line2: rest.length > 1 ? rest.slice(0, -1).join(", ") : undefined,
    city: parts.length >= 2 ? parts[parts.length - 2] : parts[0] || "Cairo",
    governorate: parts[parts.length - 1] || "Cairo",
    area: parts.length > 2 ? parts[0] : undefined,
    is_default: true,
  });
  if (!updated.ok) return updated;

  return { ok: true, addresses: await listAddresses() };
}
