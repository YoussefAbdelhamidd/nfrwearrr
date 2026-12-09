import { cookies } from "next/headers";
import { authBase, apiRequest, TOKEN_COOKIE } from "@/lib/api";
import { normalizeUser, type AuthUser } from "@/lib/auth";

export const tokenCookieOptions = {
  httpOnly: true,
  sameSite: "lax" as const,
  secure: process.env.NODE_ENV === "production",
  path: "/",
  maxAge: 60 * 60 * 24 * 14,
};

export async function readToken() {
  const jar = await cookies();
  return jar.get(TOKEN_COOKIE)?.value ?? null;
}

export async function getCurrentUser(): Promise<AuthUser | null> {
  const token = await readToken();
  if (!token) return null;
  try {
    const { data } = await apiRequest<unknown>(authBase(), "/user", { token });
    return normalizeUser(data);
  } catch {
    return null;
  }
}
