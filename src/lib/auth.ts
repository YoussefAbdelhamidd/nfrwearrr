export type AuthUser = {
  id: string;
  name: string | null;
  email: string | null;
  phone: string | null;
  birthday: string | null;
  emailVerified?: boolean;
  preferences: {
    drops: boolean;
    restock_sms: boolean;
    journal: boolean;
  };
  role: "user" | "admin";
};

export type AuthFormState = {
  ok: boolean;
  message?: string;
  fieldErrors: Record<string, string>;
};

export const emptyAuthState: AuthFormState = { ok: false, fieldErrors: {} };

function asRecord(value: unknown): Record<string, unknown> | null {
  return value && typeof value === "object" && !Array.isArray(value)
    ? (value as Record<string, unknown>)
    : null;
}

function userRecord(payload: unknown) {
  const root = asRecord(payload);
  if (!root) return null;
  const data = asRecord(root.data);
  const nested = asRecord(root.user) ?? asRecord(data?.user) ?? data ?? root;
  if (!nested) return null;
  if (nested.id == null && nested.email == null && nested.phone == null && nested.role == null) {
    return null;
  }
  return nested;
}

export function normalizeUser(payload: unknown): AuthUser | null {
  const user = userRecord(payload);
  if (!user) return null;
  const role = user.role === "admin" || user.is_admin === true ? "admin" : "user";
  const prefs = asRecord(user.preferences);
  return {
    id: user.id == null ? "" : String(user.id),
    name: typeof user.name === "string" && user.name ? user.name : null,
    email: typeof user.email === "string" && user.email ? user.email : null,
    phone: typeof user.phone === "string" && user.phone ? user.phone : null,
    birthday: typeof user.birthday === "string" && user.birthday ? user.birthday : null,
    emailVerified: typeof user.email_verified_at === "string" && user.email_verified_at.length > 0,
    preferences: {
      drops: prefs?.drops !== false,
      restock_sms: prefs?.restock_sms === true,
      journal: prefs?.journal !== false,
    },
    role,
  };
}

export function tokenFromAuthPayload(payload: unknown) {
  const root = asRecord(payload);
  if (!root) return null;
  if (typeof root.token === "string" && root.token) return root.token;
  const data = asRecord(root.data);
  if (typeof data?.token === "string" && data.token) return data.token;
  const user = asRecord(root.user);
  if (typeof user?.token === "string" && user.token) return user.token;
  return null;
}

export function adminGate(user: AuthUser | null): "ok" | "anonymous" | "forbidden" {
  if (!user) return "anonymous";
  if (user.role !== "admin") return "forbidden";
  return "ok";
}

export function loginPayload(input: { phone?: string; email?: string; password: string }) {
  const phone = input.phone?.trim();
  const email = input.email?.trim();
  if (phone) {
    if (phone.includes("@")) {
      return { email: phone, password: input.password };
    }
    return { phone, password: input.password };
  }
  if (email) {
    return { email, password: input.password };
  }
  return { phone: "", password: input.password };
}

export function registerPayload(input: {
  email?: string;
  phone: string;
  password: string;
  passwordConfirmation: string;
  name?: string;
}) {
  const body: Record<string, string> = {
    phone: input.phone.trim(),
    password: input.password,
    password_confirmation: input.passwordConfirmation,
  };
  const email = input.email?.trim();
  if (email) body.email = email;
  const name = input.name?.trim();
  if (name) body.name = name;
  return body;
}
