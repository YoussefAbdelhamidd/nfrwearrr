/**
 * UI-only mode: no Laravel/API calls. Catalog, auth, checkout, contact,
 * and orders use local static fixtures so the storefront can be tested alone.
 *
 * Toggle with NEXT_PUBLIC_UI_ONLY=true (default on while designing).
 */
export const UI_ONLY =
  process.env.NEXT_PUBLIC_UI_ONLY !== "false" &&
  process.env.NEXT_PUBLIC_UI_ONLY !== "0";

export const DEMO_TOKEN = "nfr-ui-demo-token";

export const DEMO_USER = {
  id: "demo-1",
  name: "Ahmed Magdy",
  email: "ahmed@email.com",
  phone: "+20 100 000 0000",
  role: "user" as const,
};

export const DEMO_ADMIN = {
  id: "demo-admin",
  name: "NFR Admin",
  email: "admin@nfrwear.com",
  phone: null,
  role: "admin" as const,
};
