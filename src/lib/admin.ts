import { API_ORIGIN } from "@/lib/api";

/** Laravel Command Center origin (Blade admin). */
export function adminOrigin() {
  return API_ORIGIN;
}

export function adminDashboardUrl() {
  return `${adminOrigin()}/admin`;
}

export function adminLoginUrl(next?: string | null) {
  const url = new URL(`${adminOrigin()}/login`);
  if (next) url.searchParams.set("redirect", next);
  return url.toString();
}
