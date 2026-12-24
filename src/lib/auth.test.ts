import { describe, expect, it } from "vitest";
import {
  adminGate,
  loginPayload,
  normalizeUser,
  registerPayload,
  tokenFromAuthPayload,
} from "@/lib/auth";

describe("auth payloads", () => {
  it("signs customers in with phone and admins with email", () => {
    expect(loginPayload({ phone: "01000000000", password: "secret" })).toEqual({
      phone: "01000000000",
      password: "secret",
    });
    expect(loginPayload({ email: "admin@nfr.test", password: "secret" })).toEqual({
      email: "admin@nfr.test",
      password: "secret",
    });
  });

  it("registers with phone and password without requiring email", () => {
    expect(
      registerPayload({
        phone: "01012345678",
        password: "secret123",
        passwordConfirmation: "secret123",
        name: "Nour",
      }),
    ).toEqual({
      phone: "01012345678",
      password: "secret123",
      password_confirmation: "secret123",
      name: "Nour",
    });
    expect(
      registerPayload({
        phone: "01012345678",
        password: "secret123",
        passwordConfirmation: "secret123",
      }),
    ).not.toHaveProperty("email");
  });
});

describe("auth session parsing", () => {
  it("reads the bearer token and role", () => {
    const payload = {
      token: "plain-text-token",
      user: { id: 3, name: "Nour", phone: "+201012345678", email: null, role: "user" },
    };
    expect(tokenFromAuthPayload(payload)).toBe("plain-text-token");
    expect(normalizeUser(payload)).toMatchObject({
      id: "3",
      phone: "+201012345678",
      email: null,
      role: "user",
    });
  });

  it("treats is_admin as the admin role", () => {
    expect(normalizeUser({ user: { id: 1, email: "a@nfr.test", is_admin: true } })?.role).toBe(
      "admin",
    );
  });
});

describe("adminGate", () => {
  it("blocks anonymous visitors and non-admin accounts", () => {
    const prefs = { drops: true, restock_sms: false, journal: true };
    expect(adminGate(null)).toBe("anonymous");
    expect(
      adminGate({
        id: "1",
        name: null,
        email: null,
        phone: "+201012345678",
        birthday: null,
        preferences: prefs,
        role: "user",
      }),
    ).toBe("forbidden");
    expect(
      adminGate({
        id: "2",
        name: "Admin",
        email: "a@nfr.test",
        phone: null,
        birthday: null,
        preferences: prefs,
        role: "admin",
      }),
    ).toBe("ok");
  });
});
