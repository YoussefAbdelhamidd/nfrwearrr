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

const DEFAULT_CATALOG = "http://127.0.0.1:8000/api/v1";

export function catalogBase() {
  return (process.env.NEXT_PUBLIC_API_URL ?? DEFAULT_CATALOG).replace(/\/$/, "");
}

/** Bearer auth and admin routes live on `/api`, beside the versioned catalog. */
export function authBase() {
  const catalog = catalogBase();
  if (catalog.endsWith("/api/v1")) return catalog.slice(0, -"/v1".length);
  if (catalog.endsWith("/api")) return catalog;
  return `${catalog}/api`;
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
