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
import { DEMO_TOKEN, UI_ONLY } from "@/lib/ui-mode";

function failure(error: unknown): AuthFormState {
  if (error instanceof ApiError) {
    return { ok: false, message: error.message, fieldErrors: error.fieldErrors };
  }
  return { ok: false, message: "Could not reach the account service.", fieldErrors: {} };
}

async function establishSession(
  payload: unknown,
  requireAdmin: boolean,
): Promise<AuthFormState | never> {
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

async function establishDemoSession(requireAdmin: boolean) {
  const jar = await cookies();
  jar.set(
    TOKEN_COOKIE,
    requireAdmin ? `${DEMO_TOKEN}-admin` : DEMO_TOKEN,
    tokenCookieOptions,
  );
}

export async function signIn(
  _prev: AuthFormState,
  formData: FormData,
): Promise<AuthFormState> {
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
  } else {
    const hasEmail = Boolean(email.trim());
    const hasPhone = Boolean(phone.trim());
    if (!hasEmail && !hasPhone) {
      fieldErrors.email = "Enter email or phone";
      fieldErrors.phone = "Enter email or phone";
    } else if (hasEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      fieldErrors.email = "Enter a valid email";
    }
  }
  if (Object.keys(fieldErrors).length) {
    return { ok: false, message: "Check the highlighted fields.", fieldErrors };
  }

  if (UI_ONLY) {
    await establishDemoSession(mode === "admin");
  } else {
    try {
      const { data } = await apiRequest<unknown>(authBase(), "/login", {
        method: "POST",
        body:
          mode === "admin"
            ? loginPayload({ email, password })
            : loginPayload(
                email.trim() ? { email, password } : { phone, password },
              ),
      });
      const result = await establishSession(data, mode === "admin");
      if (!result.ok) return result;
    } catch (error) {
      return failure(error);
    }
  }

  const safeNext =
    next.startsWith("/") &&
    !next.startsWith("//") &&
    !next.includes("://") &&
    !next.startsWith("/login")
      ? next
      : "";
  const destination =
    mode === "admin"
      ? safeNext.startsWith("/admin")
        ? safeNext
        : "/admin"
      : safeNext || "/account";
  redirect(destination);
}

export async function signUp(
  _prev: AuthFormState,
  formData: FormData,
): Promise<AuthFormState> {
  const first = String(formData.get("first_name") ?? "").trim();
  const last = String(formData.get("last_name") ?? "").trim();
  const legacyName = String(formData.get("name") ?? "").trim();
  const name = [first, last].filter(Boolean).join(" ") || legacyName;
  const email = String(formData.get("email") ?? "").trim();
  const phone = String(formData.get("phone") ?? "");
  const password = String(formData.get("password") ?? "");
  const passwordConfirmation = String(formData.get("password_confirmation") ?? "");
  const terms = formData.get("terms") === "on";

  const fieldErrors: Record<string, string> = {};
  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    fieldErrors.email = "Enter a valid email";
  }
  if (!phone.trim()) fieldErrors.phone = "Phone number is required";
  if (password.length < 8) fieldErrors.password = "Use at least 8 characters";
  if (password !== passwordConfirmation) {
    fieldErrors.password_confirmation = "Passwords do not match";
  }
  if (!terms) fieldErrors.terms = "Accept Terms & Privacy to continue";
  if (Object.keys(fieldErrors).length) {
    return { ok: false, message: "Check the highlighted fields.", fieldErrors };
  }

  if (UI_ONLY) {
    await establishDemoSession(false);
    redirect("/account");
  }

  try {
    const { data } = await apiRequest<unknown>(authBase(), "/register", {
      method: "POST",
      body: registerPayload({ email, phone, password, passwordConfirmation, name }),
    });
    const result = await establishSession(data, false);
    if (!result.ok) return result;
  } catch (error) {
    return failure(error);
  }

  redirect("/verify");
}

export async function verifyEmailCode(
  code: string,
): Promise<{ ok: true } | { ok: false; message: string }> {
  const trimmed = code.replace(/\D/g, "");
  if (trimmed.length !== 6) {
    return { ok: false, message: "Enter the 6-digit code from your email." };
  }

  if (UI_ONLY) return { ok: true };

  const token = await readToken();
  if (!token) return { ok: false, message: "Sign in again to verify your email." };

  try {
    await apiRequest(authBase(), "/email/verify", {
      method: "POST",
      token,
      body: { code: trimmed },
    });
    return { ok: true };
  } catch (error) {
    return {
      ok: false,
      message: error instanceof ApiError ? error.message : "Could not verify that code.",
    };
  }
}

export async function resendEmailCode(): Promise<
  { ok: true; message: string } | { ok: false; message: string }
> {
  if (UI_ONLY) {
    return { ok: true, message: "Code resent (demo)." };
  }

  const token = await readToken();
  if (!token) return { ok: false, message: "Sign in again to resend the code." };

  try {
    await apiRequest(authBase(), "/email/resend", { method: "POST", token });
    return { ok: true, message: "A new code is on its way." };
  } catch (error) {
    return {
      ok: false,
      message: error instanceof ApiError ? error.message : "Could not resend the code.",
    };
  }
}

export async function signOut() {
  const token = await readToken();
  if (token && !UI_ONLY) {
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
