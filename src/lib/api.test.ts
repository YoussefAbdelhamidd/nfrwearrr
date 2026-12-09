import { afterEach, describe, expect, it, vi } from "vitest";
import {
  ApiError,
  apiRequest,
  fieldErrorsFromBody,
  guestTokenFromSetCookie,
  messageFromBody,
} from "@/lib/api";

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("api errors", () => {
  it("reads Laravel 422 field errors", () => {
    const body = {
      message: "The phone has already been taken.",
      errors: { phone: ["The phone has already been taken."], password: ["Too short."] },
    };
    expect(messageFromBody(body, 422)).toBe("The phone has already been taken.");
    expect(fieldErrorsFromBody(body)).toEqual({
      phone: "The phone has already been taken.",
      password: "Too short.",
    });
  });
});

describe("apiRequest", () => {
  it("sends a bearer token and does not include credentials", async () => {
    const fetchMock = vi.fn(async () =>
      new Response(JSON.stringify({ data: [] }), {
        status: 200,
        headers: { "Content-Type": "application/json" },
      }),
    );
    vi.stubGlobal("fetch", fetchMock);

    await apiRequest("http://api.test/api/v1", "/products", { token: "secret-token" });

    const [url, init] = fetchMock.mock.calls[0] as unknown as [string, RequestInit];
    expect(url).toBe("http://api.test/api/v1/products");
    expect(init.credentials).toBeUndefined();
    const headers = new Headers(init.headers);
    expect(headers.get("Authorization")).toBe("Bearer secret-token");
    expect(headers.get("Cookie")).toBeNull();
  });

  it("throws ApiError with field errors on 422", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async () =>
        new Response(
          JSON.stringify({ message: "Invalid", errors: { phone: ["Required"] } }),
          { status: 422, headers: { "Content-Type": "application/json" } },
        ),
      ),
    );

    await expect(apiRequest("http://api.test", "/login", { method: "POST", body: {} })).rejects.toMatchObject({
      name: "ApiError",
      status: 422,
      fieldErrors: { phone: "Required" },
    } satisfies Partial<ApiError>);
  });
});

describe("guest cart cookie", () => {
  it("reads only the guest cart token from Set-Cookie", () => {
    expect(
      guestTokenFromSetCookie([
        "nfr_guest_token=abc-123; Max-Age=2592000; Path=/; HttpOnly; SameSite=lax",
        "XSRF-TOKEN=nope; Path=/",
      ]),
    ).toBe("abc-123");
  });
});
