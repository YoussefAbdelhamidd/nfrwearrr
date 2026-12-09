"use server";

import { ApiError, apiRequest, authBase } from "@/lib/api";
import { UI_ONLY } from "@/lib/ui-mode";

export async function requestPasswordReset(
  email: string,
): Promise<{ ok: true; message: string } | { ok: false; message: string }> {
  const trimmed = email.trim();
  if (!trimmed || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) {
    return { ok: false, message: "Enter a valid email." };
  }

  if (UI_ONLY) {
    return { ok: true, message: "If that email exists, a reset code is on its way." };
  }

  try {
    const { data } = await apiRequest<{ data?: { message?: string } }>(
      authBase(),
      "/password/forgot",
      { method: "POST", body: { email: trimmed } },
    );
    return {
      ok: true,
      message: data.data?.message ?? "If that email exists, a reset code is on its way.",
    };
  } catch (error) {
    return {
      ok: false,
      message: error instanceof ApiError ? error.message : "Could not send reset code.",
    };
  }
}

export async function resetPasswordWithCode(input: {
  email: string;
  code: string;
  password: string;
  passwordConfirmation: string;
}): Promise<{ ok: true } | { ok: false; message: string; fieldErrors?: Record<string, string> }> {
  if (UI_ONLY) return { ok: true };

  try {
    await apiRequest(authBase(), "/password/reset", {
      method: "POST",
      body: {
        email: input.email.trim(),
        code: input.code.replace(/\D/g, ""),
        password: input.password,
        password_confirmation: input.passwordConfirmation,
      },
    });
    return { ok: true };
  } catch (error) {
    if (error instanceof ApiError) {
      return { ok: false, message: error.message, fieldErrors: error.fieldErrors };
    }
    return { ok: false, message: "Could not reset password." };
  }
}
