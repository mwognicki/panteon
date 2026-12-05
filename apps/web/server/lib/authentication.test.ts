// @vitest-environment node

import loginRoute from "@panteon/web/server/api/auth/login.post";
import logoutRoute from "@panteon/web/server/api/auth/logout.post";
import sessionRoute from "@panteon/web/server/api/auth/session.get";
import type { TAuthenticationTokens } from "@panteon/web/server/types/auth";
import { H3 } from "nitro/h3";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const TOKENS: TAuthenticationTokens = {
  accessToken: "access-token",
  tokenType: "Bearer",
  refreshToken: "refresh-token",
  expiresIn: 900,
};

const app = new H3()
  .post("/api/auth/login", loginRoute)
  .post("/api/auth/logout", logoutRoute)
  .get("/api/auth/session", sessionRoute);
const gatewayFetch = vi.fn<typeof fetch>();

function sessionCookie(expiresAt = Date.now() + 60_000): string {
  return `panteon_session=${encodeURIComponent(JSON.stringify({ tokens: TOKENS, expiresAt }))}`;
}

function gatewayData(data: unknown): Response {
  return Response.json({ data });
}

function rejectedCredentials(): Response {
  return Response.json({
    errors: [{ message: "Unauthorized", extensions: { code: "UNAUTHENTICATED" } }],
  });
}

beforeEach(() => {
  gatewayFetch.mockReset();
  vi.stubGlobal("fetch", gatewayFetch);
  vi.stubEnv("GATEWAY_GRAPHQL_URL", "http://gateway.test/graphql");
  vi.stubEnv("NODE_ENV", "production");
});

afterEach(() => {
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
});

describe("cookie authentication boundary", () => {
  it("keeps login tokens in the httpOnly cookie and deletes the same cookie on logout", async () => {
    gatewayFetch.mockResolvedValueOnce(gatewayData({ loginWithPassword: TOKENS }));
    const response = await app.request("http://web.test/api/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: "user@example.com", password: "password" }),
    });

    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({ ok: true });
    expect(response.headers.get("cache-control")).toBe("no-store");
    const cookie = response.headers.get("set-cookie")!;
    expect(cookie).toContain("HttpOnly");
    expect(cookie).toContain("Secure");
    expect(cookie).toContain("SameSite=Strict");
    expect(cookie).toContain("Max-Age=604800");
    expect(cookie).toContain("Path=/");
    expect(JSON.parse(decodeURIComponent(cookie.split(";")[0]!.split("=")[1]!))).toMatchObject({
      tokens: TOKENS,
      expiresAt: expect.any(Number),
    });

    const logout = await app.request("http://web.test/api/auth/logout", { method: "POST" });
    expect(await logout.json()).toEqual({ ok: true });
    expect(logout.headers.get("set-cookie")).toContain("panteon_session=;");
    expect(logout.headers.get("set-cookie")).toContain("Max-Age=0");
    expect(logout.headers.get("set-cookie")).toContain("Path=/");
    expect(logout.headers.get("cache-control")).toBe("no-store");
    expect(gatewayFetch).toHaveBeenCalledTimes(1);
  });

  it("refreshes an expired access token before validating me and exposes only session status", async () => {
    const refreshed = { ...TOKENS, accessToken: "new-access", refreshToken: "new-refresh" };
    const user = {
      country: "GQ",
      id: "user-id",
      language: { app: "pl", browser: "pl", preferred: null },
    };
    gatewayFetch
      .mockResolvedValueOnce(gatewayData({ refreshAccessToken: refreshed }))
      .mockResolvedValueOnce(gatewayData({ me: user }));
    const response = await app.request("http://web.test/api/auth/session", {
      headers: { Cookie: sessionCookie(Date.now() - 1_000) },
    });

    expect(await response.json()).toEqual({
      isAuthenticated: true,
      expiresAt: expect.any(Number),
      user,
    });
    const refreshRequest = gatewayFetch.mock.calls[0]!;
    const meRequest = gatewayFetch.mock.calls[1]!;
    expect(refreshRequest[0]).toBe("http://gateway.test/graphql");
    expect(JSON.parse(String(refreshRequest[1]!.body)).variables).toEqual({
      input: { refreshToken: TOKENS.refreshToken },
    });
    expect(new Headers(meRequest[1]!.headers).get("authorization")).toBe("Bearer new-access");
    expect(response.headers.get("set-cookie")).toContain("new-refresh");
  });

  it("clears credentials when Gateway rejects me even though the cookie has not expired", async () => {
    gatewayFetch.mockResolvedValueOnce(rejectedCredentials());
    const response = await app.request("http://web.test/api/auth/session", {
      headers: { Cookie: sessionCookie() },
    });

    expect(await response.json()).toEqual({ isAuthenticated: false });
    expect(response.headers.get("set-cookie")).toContain("Max-Age=0");
  });

  it("does not report logout or discard credentials when me fails during an outage", async () => {
    gatewayFetch.mockRejectedValueOnce(new TypeError("Network unavailable"));
    const response = await app.request("http://web.test/api/auth/session", {
      headers: { Cookie: sessionCookie() },
    });

    expect(response.status).toBe(502);
    expect(response.headers.get("set-cookie")).toBeNull();
  });
});
