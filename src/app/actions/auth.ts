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
import { PROMO_REVEAL_COOKIE } from "@/components/popups/promo";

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


/** Flags the client to reveal the WELCOME10 member promo code after login / sign-up. */
async function flagPromoReveal(kind: "login" | "signup") {
  const jar = await cookies();
  jar.set(PROMO_REVEAL_COOKIE, kind, {
    httpOnly: false,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 10,
  });
}

export async function signIn(
  _prev: AuthFormState,
  formData: FormData,
): Promise<AuthFormState> {
  const mode = String(formData.get("mode") ?? "user");
  const password = String(formData.get("password") ?? "");
  const phone = String(formData.get("phone") ?? "").trim();
  const email = String(formData.get("email") ?? "").trim();
  const next = String(formData.get("next") ?? "");

  const fieldErrors: Record<string, string> = {};
  if (!password) fieldErrors.password = "Password is required";
  if (mode === "admin") {
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      fieldErrors.email = "Enter a valid email";
    }
  } else {
    if (!phone && !email) {
      fieldErrors.phone = "Enter your phone number";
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
            : loginPayload({ phone: phone || undefined, email: email || undefined, password }),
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
  if (mode !== "admin") {
    await flagPromoReveal("login");
  }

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
  const phone = String(formData.get("phone") ?? "").trim();
  const password = String(formData.get("password") ?? "");
  const passwordConfirmation = String(formData.get("password_confirmation") ?? "");
  const terms = formData.get("terms") === "on";

  const fieldErrors: Record<string, string> = {};
  if (!name) fieldErrors.first_name = "Name is required";
  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    fieldErrors.email = "Enter a valid email";
  }
  const phoneDigits = phone.replace(/\D+/g, "");
  if (!phone || phoneDigits.length < 8) {
    fieldErrors.phone = "Enter a valid phone number (e.g. 010 1234 5678)";
  }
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
    await flagPromoReveal("signup");
    redirect("/account");
  }

  try {
    const { data } = await apiRequest<unknown>(authBase(), "/register", {
      method: "POST",
      body: registerPayload({
        email: email || undefined,
        phone,
        password,
        passwordConfirmation,
        name,
      }),
    });
    const result = await establishSession(data, false);
    if (!result.ok) return result;
  } catch (error) {
    return failure(error);
  }

  await flagPromoReveal("signup");
  redirect("/account");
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
