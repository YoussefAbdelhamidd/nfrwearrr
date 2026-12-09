/**
 * Live API mode only — fixtures/demo auth are disabled.
 */
export const UI_ONLY = false;

export const DEMO_TOKEN = "nfr-ui-demo-token";

export const DEMO_USER = {
  id: "demo-1",
  name: "Ahmed Magdy",
  email: "ahmed@email.com",
  phone: "+20 100 000 0000",
  birthday: null as string | null,
  preferences: {
    drops: true,
    restock_sms: false,
    journal: true,
  },
  role: "user" as const,
};

export const DEMO_ADMIN = {
  id: "demo-admin",
  name: "NFR Admin",
  email: "admin@nfrwear.com",
  phone: null,
  birthday: null as string | null,
  preferences: {
    drops: true,
    restock_sms: false,
    journal: true,
  },
  role: "admin" as const,
};
