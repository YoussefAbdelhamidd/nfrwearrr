import { cookies } from "next/headers";
import { authBase, apiRequest, TOKEN_COOKIE } from "@/lib/api";
import { normalizeUser, type AuthUser } from "@/lib/auth";
import { DEMO_ADMIN, DEMO_TOKEN, DEMO_USER, UI_ONLY } from "@/lib/ui-mode";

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

  if (UI_ONLY) {
    if (token === `${DEMO_TOKEN}-admin`) return { ...DEMO_ADMIN };
    if (token.startsWith(DEMO_TOKEN)) return { ...DEMO_USER };
    return { ...DEMO_USER };
  }

  try {
    const { data } = await apiRequest<unknown>(authBase(), "/user", { token });
    return normalizeUser(data);
  } catch {
    return null;
  }
}
