"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { ApiError, apiRequest, authBase, TOKEN_COOKIE } from "@/lib/api";
import {
  loginPayload,
  normalizeUser,
  registerPayload,
  tokenFromAuthPayload,
  type AuthFormState,
} from "@/lib/auth";
import { readToken, tokenCookieOptions } from "@/lib/session";

function failure(error: unknown): AuthFormState {
  if (error instanceof ApiError) {
    return { ok: false, message: error.message, fieldErrors: error.fieldErrors };
  }
  return { ok: false, message: "Could not reach the account service.", fieldErrors: {} };
}

async function establishSession(payload: unknown, requireAdmin: boolean): Promise<AuthFormState | never> {
  const token = tokenFromAuthPayload(payload);
  const user = normalizeUser(payload);
  if (!token || !user) {
    return { ok: false, message: "Sign-in response did not include a token.", fieldErrors: {} };
  }
  if (requireAdmin && user.role !== "admin") {
    return { ok: false, message: "This account does not have admin access.", fieldErrors: {} };
  }
  const jar = await cookies();
  jar.set(TOKEN_COOKIE, token, tokenCookieOptions);
  return { ok: true, fieldErrors: {} };
}

export async function signIn(_prev: AuthFormState, formData: FormData): Promise<AuthFormState> {
  const mode = String(formData.get("mode") ?? "user");
  const password = String(formData.get("password") ?? "");
  const phone = String(formData.get("phone") ?? "");
  const email = String(formData.get("email") ?? "");
  const next = String(formData.get("next") ?? "");

  const fieldErrors: Record<string, string> = {};
  if (!password) fieldErrors.password = "Password is required";
  if (mode === "admin") {
    if (!email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      fieldErrors.email = "Enter a valid email";
    }
  } else if (!phone.trim()) {
    fieldErrors.phone = "Phone number is required";
  }
  if (Object.keys(fieldErrors).length) {
    return { ok: false, message: "Check the highlighted fields.", fieldErrors };
  }

  try {
    const { data } = await apiRequest<unknown>(authBase(), "/login", {
      method: "POST",
      body: loginPayload(mode === "admin" ? { email, password } : { phone, password }),
    });
    const result = await establishSession(data, mode === "admin");
    if (!result.ok) return result;
  } catch (error) {
    return failure(error);
  }

  const destination = mode === "admin" && next.startsWith("/admin") ? next : mode === "admin" ? "/admin" : "/";
  redirect(destination);
}

export async function signUp(_prev: AuthFormState, formData: FormData): Promise<AuthFormState> {
  const name = String(formData.get("name") ?? "");
  const phone = String(formData.get("phone") ?? "");
  const password = String(formData.get("password") ?? "");
  const passwordConfirmation = String(formData.get("password_confirmation") ?? "");
  const terms = formData.get("terms") === "on";

  const fieldErrors: Record<string, string> = {};
  if (!phone.trim()) fieldErrors.phone = "Phone number is required";
  if (password.length < 8) fieldErrors.password = "Use at least 8 characters";
  if (password !== passwordConfirmation) fieldErrors.password_confirmation = "Passwords do not match";
  if (!terms) fieldErrors.terms = "Accept Terms & Privacy to continue";
  if (Object.keys(fieldErrors).length) {
    return { ok: false, message: "Check the highlighted fields.", fieldErrors };
  }

  try {
    const { data } = await apiRequest<unknown>(authBase(), "/register", {
      method: "POST",
      body: registerPayload({ phone, password, passwordConfirmation, name }),
    });
    const result = await establishSession(data, false);
    if (!result.ok) return result;
  } catch (error) {
    return failure(error);
  }

  redirect("/");
}

export async function signOut() {
  const token = await readToken();
  if (token) {
    try {
      await apiRequest(authBase(), "/logout", { method: "POST", token });
    } catch {
      // The local cookie is the session. Clear it even if the API is unreachable.
    }
  }
  const jar = await cookies();
  jar.delete(TOKEN_COOKIE);
  redirect("/");
}
