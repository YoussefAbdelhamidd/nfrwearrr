
const CONSENT_KEY = "nfr_analytics_consent";
const SESSION_KEY = "nfr_analytics_session";

function uuid(): string {
  if (typeof crypto !== "undefined" && crypto.randomUUID) {
    return crypto.randomUUID();
  }
  return "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0;
    const v = c === "x" ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
}

export function getConsent(): "granted" | "denied" | "unknown" {
  if (typeof window === "undefined") return "unknown";
  const value = window.localStorage.getItem(CONSENT_KEY);
  if (value === "granted" || value === "denied") return value;
  return "unknown";
}

export function setConsent(value: "granted" | "denied") {
  window.localStorage.setItem(CONSENT_KEY, value);
}

function sessionKey(): string {
  let key = window.sessionStorage.getItem(SESSION_KEY);
  if (!key) {
    key = uuid();
    window.sessionStorage.setItem(SESSION_KEY, key);
  }
  return key;
}

export function captureAttributionFromUrl() {
  if (typeof window === "undefined") return;
  const params = new URLSearchParams(window.location.search);
  const keys = ["utm_source", "utm_medium", "utm_campaign", "utm_content", "utm_term"] as const;
  const found = keys.some((k) => params.get(k));
  if (!found) return;
  const payload: Record<string, string> = {
    landing_path: window.location.pathname,
    referrer: document.referrer || "",
  };
  for (const key of keys) {
    const value = params.get(key);
    if (value) payload[key] = value;
  }
  window.sessionStorage.setItem("nfr_attribution", JSON.stringify(payload));
}

export function readAttribution(): Record<string, string> {
  if (typeof window === "undefined") return {};
  try {
    return JSON.parse(window.sessionStorage.getItem("nfr_attribution") || "{}") as Record<
      string,
      string
    >;
  } catch {
    return {};
  }
}

export async function track(
  name: string,
  properties: Record<string, unknown> = {},
  path?: string,
) {
  if (typeof window === "undefined") return;
  // Analytics is off by default: only send events after explicit consent.
  if (getConsent() !== "granted") return;

  try {
    await fetch("/api/events", {
      method: "POST",
      headers: { Accept: "application/json", "Content-Type": "application/json" },
      body: JSON.stringify({
        event_id: uuid(),
        name,
        path: path ?? window.location.pathname,
        properties,
        consent_state: "granted",
        session_key: sessionKey(),
        occurred_at: new Date().toISOString(),
      }),
    });
  } catch {
    // Analytics must never block UX
  }
}
