/**
 * NFR has no oversized pieces, so strip any "oversized" wording that may still
 * come back from backend/CMS copy (e.g. an older API host) before rendering.
 */
export function withoutOversized(text: string): string {
  return text
    .replace(/\brelaxed oversized\b/gi, "relaxed")
    .replace(/\boversized relaxed\b/gi, "relaxed")
    .replace(/\boversized\b/gi, "relaxed")
    .replace(/\bover-sized\b/gi, "relaxed")
    .replace(/\ban relaxed\b/g, "a relaxed")
    .replace(/\bAn relaxed\b/g, "A relaxed")
    .replace(/(الأوفر سايز|الاوفر سايز|أوفر سايز|اوفر سايز|أوفرسايز|اوفرسايز)/g, "");
}

export function withoutOversizedDeep<T>(value: T): T {
  if (typeof value === "string") return withoutOversized(value) as T;
  if (Array.isArray(value)) return value.map((v) => withoutOversizedDeep(v)) as T;
  if (value && typeof value === "object") {
    return Object.fromEntries(
      Object.entries(value as Record<string, unknown>).map(([k, v]) => [k, withoutOversizedDeep(v)]),
    ) as T;
  }
  return value;
}
