"use server";

import { ApiError, apiRequest, catalogBase } from "@/lib/api";

export async function sendContact(input: {
  name: string;
  email: string;
  message: string;
  subject?: string;
  inquiry?: string;
}) {
  try {
    await apiRequest(catalogBase(), "/contact", { method: "POST", body: input });
    return { ok: true as const };
  } catch (error) {
    if (error instanceof ApiError) {
      return { ok: false as const, message: error.message, fieldErrors: error.fieldErrors };
    }
    return { ok: false as const, message: "Could not send your message.", fieldErrors: {} };
  }
}
