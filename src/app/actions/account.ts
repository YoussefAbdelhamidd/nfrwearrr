"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { ApiError, apiRequest, authBase, TOKEN_COOKIE } from "@/lib/api";
import { normalizeUser, type AuthFormState } from "@/lib/auth";
import { readToken } from "@/lib/session";
import { UI_ONLY } from "@/lib/ui-mode";

export async function updateProfile(
  _prev: AuthFormState,
  formData: FormData,
): Promise<AuthFormState> {
  const name = String(formData.get("name") ?? "").trim();
  const email = String(formData.get("email") ?? "").trim();
  const phone = String(formData.get("phone") ?? "").trim();
  const birthday = String(formData.get("birthday") ?? "").trim();
  let preferences: Record<string, boolean> | undefined;
  const rawPrefs = String(formData.get("preferences") ?? "");
  if (rawPrefs) {
    try {
      preferences = JSON.parse(rawPrefs) as Record<string, boolean>;
    } catch {
      preferences = undefined;
    }
  }

  const fieldErrors: Record<string, string> = {};
  if (!name) fieldErrors.name = "Name is required";
  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    fieldErrors.email = "Enter a valid email";
  }
  if (Object.keys(fieldErrors).length) {
    return { ok: false, message: "Check the highlighted fields.", fieldErrors };
  }

  if (UI_ONLY) {
    return { ok: true, message: "Profile saved.", fieldErrors: {} };
  }

  const token = await readToken();
  if (!token) {
    return { ok: false, message: "Sign in to update your profile.", fieldErrors: {} };
  }

  try {
    const { data } = await apiRequest<unknown>(authBase(), "/user", {
      method: "PATCH",
      token,
      body: {
        name,
        email: email || null,
        phone: phone || null,
        birthday: birthday || null,
        preferences,
      },
    });
    if (!normalizeUser(data)) {
      return { ok: false, message: "Profile response was incomplete.", fieldErrors: {} };
    }
    return { ok: true, message: "Profile saved.", fieldErrors: {} };
  } catch (error) {
    if (error instanceof ApiError) {
      return { ok: false, message: error.message, fieldErrors: error.fieldErrors };
    }
    return { ok: false, message: "Could not update profile.", fieldErrors: {} };
  }
}

export async function deleteAccount(): Promise<{ ok: true } | { ok: false; message: string }> {
  if (UI_ONLY) {
    const jar = await cookies();
    jar.delete(TOKEN_COOKIE);
    redirect("/");
  }

  const token = await readToken();
  if (!token) return { ok: false, message: "Sign in to delete your account." };

  try {
    await apiRequest(authBase(), "/user", { method: "DELETE", token });
    const jar = await cookies();
    jar.delete(TOKEN_COOKIE);
    redirect("/");
  } catch (error) {
    return {
      ok: false,
      message: error instanceof ApiError ? error.message : "Could not delete account.",
    };
  }
}

export async function updatePassword(
  _prev: AuthFormState,
  formData: FormData,
): Promise<AuthFormState> {
  const current = String(formData.get("current_password") ?? "");
  const password = String(formData.get("password") ?? "");
  const confirmation = String(formData.get("password_confirmation") ?? "");
  const logoutOthers = formData.get("logout_others") === "on";

  const fieldErrors: Record<string, string> = {};
  if (!current) fieldErrors.current_password = "Current password is required";
  if (password.length < 8) fieldErrors.password = "Use at least 8 characters";
  if (password !== confirmation) {
    fieldErrors.password_confirmation = "Passwords do not match";
  }
  if (Object.keys(fieldErrors).length) {
    return { ok: false, message: "Check the highlighted fields.", fieldErrors };
  }

  if (UI_ONLY) {
    return { ok: true, message: "Password updated.", fieldErrors: {} };
  }

  const token = await readToken();
  if (!token) {
    return { ok: false, message: "Sign in to change your password.", fieldErrors: {} };
  }

  try {
    await apiRequest(authBase(), "/user/password", {
      method: "PUT",
      token,
      body: {
        current_password: current,
        password,
        password_confirmation: confirmation,
        logout_others: logoutOthers,
      },
    });
    return { ok: true, message: "Password updated.", fieldErrors: {} };
  } catch (error) {
    if (error instanceof ApiError) {
      return { ok: false, message: error.message, fieldErrors: error.fieldErrors };
    }
    return { ok: false, message: "Could not update password.", fieldErrors: {} };
  }
}
