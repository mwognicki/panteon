// @vitest-environment node

import graphqlRoute from "@panteon/web/server/api/graphql.post";
import { H3 } from "nitro/h3";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const app = new H3().post("/api/graphql", graphqlRoute);
const gatewayFetch = vi.fn<typeof fetch>();

beforeEach(() => {
  gatewayFetch.mockReset();
  vi.stubGlobal("fetch", gatewayFetch);
  vi.stubEnv("GATEWAY_GRAPHQL_URL", "http://gateway.test/graphql");
});

afterEach(() => {
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
});

describe("cookie-authenticated GraphQL proxy", () => {
  it("translates the cookie to bearer authorization without forwarding browser cookies", async () => {
    const cookie = encodeURIComponent(
      JSON.stringify({
        expiresAt: Date.now() + 60_000,
        tokens: {
          accessToken: "session-access",
          refreshToken: "session-refresh",
          tokenType: "Bearer",
          expiresIn: 900,
        },
      }),
    );
    const payload = { data: { me: { id: "user-id" } } };
    gatewayFetch.mockResolvedValueOnce(Response.json(payload));
    const response = await app.request("http://web.test/api/graphql", {
      method: "POST",
      headers: {
        Authorization: "Bearer browser-supplied",
        "Content-Type": "application/json",
        Cookie: `panteon_session=${cookie}; unrelated=private`,
      },
      body: JSON.stringify({ query: "query { me { id } }" }),
    });

    const headers = new Headers(gatewayFetch.mock.calls[0]![1]!.headers);
    expect(headers.get("authorization")).toBe("Bearer session-access");
    expect(headers.has("cookie")).toBe(false);
    expect(await response.json()).toEqual(payload);
    expect(response.headers.get("cache-control")).toBe("no-store");
  });

  it("does not forward the original operation after Gateway rejects refresh", async () => {
    const cookie = encodeURIComponent(
      JSON.stringify({
        expiresAt: Date.now() - 1_000,
        tokens: {
          accessToken: "expired-access",
          refreshToken: "rejected-refresh",
          tokenType: "Bearer",
          expiresIn: 900,
        },
      }),
    );
    gatewayFetch.mockResolvedValueOnce(
      Response.json({
        errors: [{ message: "Unauthorized", extensions: { code: "UNAUTHENTICATED" } }],
      }),
    );
    const response = await app.request("http://web.test/api/graphql", {
      method: "POST",
      headers: { "Content-Type": "application/json", Cookie: `panteon_session=${cookie}` },
      body: JSON.stringify({
        query: 'mutation { updateUser(updateUserInput: { firstname: "Ada" }) }',
      }),
    });

    expect(response.status).toBe(401);
    expect(response.headers.get("set-cookie")).toContain("Max-Age=0");
    expect(gatewayFetch).toHaveBeenCalledTimes(1);
  });
});
