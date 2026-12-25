/**
 * Server-side Laravel client.
 *
 * Requests never use `credentials: "include"` and never call
 * `/sanctum/csrf-cookie`. Authenticated calls send `Authorization: Bearer`.
 * Sanctum then treats them as token requests and does not CSRF-check them,
 * including when they originate from the Vercel server.
 *
 * Browser code should call server actions, not this module.
 */

export const TOKEN_COOKIE = "nfr_token";
export const GUEST_CART_COOKIE = "nfr_guest_token";

const DEFAULT_API_ORIGIN = "https://nfr-backend.ethiodeploy.app";

/**
 * Prefer `NEXT_PUBLIC_API_URL` (origin or `…/api/v1`) from env — local dev should
 * point at `http://127.0.0.1:8000`. Falls back to the EthioDeploy host.
 */
function resolveApiOrigin(): string {
  const raw =
    process.env.NEXT_PUBLIC_API_URL?.trim() ||
    process.env.NFR_API_ORIGIN?.trim() ||
    DEFAULT_API_ORIGIN;
  return raw.replace(/\/api\/v1\/?$/i, "").replace(/\/$/, "") || DEFAULT_API_ORIGIN;
}

export const API_ORIGIN = resolveApiOrigin();
export const CATALOG_API_BASE = `${API_ORIGIN}/api/v1`;
export const AUTH_API_BASE = `${API_ORIGIN}/api`;

export const GUEST_CART_COOKIE_OPTIONS = {
  httpOnly: true,
  sameSite: "lax" as const,
  secure: process.env.NODE_ENV === "production",
  path: "/",
  maxAge: 60 * 60 * 24 * 30,
};

/**
 * Guest carts on the Laravel API are keyed by nfr_guest_token, but the API
 * middleware never emits the queued cookie, so the storefront must own the
 * token itself. Reuse the stored token or mint a new one; callers persist it.
 */
export function ensureGuestToken(existing: string | null | undefined): string {
  const value = existing?.trim();
  if (value && /^[A-Za-z0-9-]{8,100}$/.test(value)) return value;
  return crypto.randomUUID();
}

export function catalogBase() {
  return CATALOG_API_BASE;
}

/** Bearer auth and admin routes live on `/api`, beside the versioned catalog. */
export function authBase() {
  return AUTH_API_BASE;
}

export class ApiError extends Error {
  status: number;
  fieldErrors: Record<string, string>;

  constructor(message: string, status: number, fieldErrors: Record<string, string> = {}) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.fieldErrors = fieldErrors;
  }
}

export function fieldErrorsFromBody(body: unknown): Record<string, string> {
  if (!body || typeof body !== "object") return {};
  const errors = (body as { errors?: unknown }).errors;
  if (!errors || typeof errors !== "object") return {};
  const out: Record<string, string> = {};
  for (const [key, value] of Object.entries(errors as Record<string, unknown>)) {
    if (Array.isArray(value) && value.length > 0) out[key] = String(value[0]);
    else if (typeof value === "string" && value) out[key] = value;
  }
  return out;
}

export function messageFromBody(body: unknown, status: number) {
  if (body && typeof body === "object" && "message" in body) {
    const message = (body as { message?: unknown }).message;
    if (typeof message === "string" && message.trim()) return message;
  }
  return `Request failed (${status})`;
}

export function guestTokenFromSetCookie(setCookies: string[]): string | null {
  for (const cookie of setCookies) {
    const match = /(?:^|;\s*)nfr_guest_token=([^;]+)/.exec(cookie) ?? /^nfr_guest_token=([^;]+)/.exec(cookie);
    if (match?.[1]) return decodeURIComponent(match[1]);
  }
  return null;
}

export type ApiRequestOptions = {
  method?: string;
  body?: unknown;
  token?: string | null;
  /** Raw `nfr_guest_token` value forwarded on the server. Not a browser cookie jar. */
  guestToken?: string | null;
  headers?: HeadersInit;
  cache?: RequestCache;
};

export type ApiResult<T> = {
  data: T;
  guestToken: string | null;
};

export async function apiRequest<T>(
  base: string,
  path: string,
  options: ApiRequestOptions = {},
): Promise<ApiResult<T>> {
  const headers = new Headers(options.headers);
  if (!headers.has("Accept")) headers.set("Accept", "application/json");

  let body: BodyInit | undefined;
  if (options.body instanceof FormData) {
    body = options.body;
  } else if (options.body !== undefined) {
    if (!headers.has("Content-Type")) headers.set("Content-Type", "application/json");
    body = JSON.stringify(options.body);
  }

  if (options.token) headers.set("Authorization", `Bearer ${options.token}`);
  if (options.guestToken) {
    headers.set("Cookie", `${GUEST_CART_COOKIE}=${options.guestToken}`);
    headers.set("X-NFR-Guest-Token", options.guestToken);
  }

  const res = await fetch(`${base}${path}`, {
    method: options.method ?? (body ? "POST" : "GET"),
    headers,
    body,
    cache: options.cache ?? "no-store",
  });

  const json = (await res.json().catch(() => ({}))) as T;
  const setCookies =
    typeof res.headers.getSetCookie === "function" ? res.headers.getSetCookie() : [];
  const guestToken = guestTokenFromSetCookie(setCookies) ?? options.guestToken ?? null;

  if (!res.ok) {
    throw new ApiError(messageFromBody(json, res.status), res.status, fieldErrorsFromBody(json));
  }

  return { data: json, guestToken };
}
