// @vitest-environment node
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { proxyGraphqlRequest } from "./graphql-proxy";

const FETCH = vi.fn<typeof fetch>();

beforeEach(() => {
  FETCH.mockReset();
  vi.stubGlobal("fetch", FETCH);
  vi.stubEnv("GATEWAY_GRAPHQL_URL", "https://gateway.example.test/graphql");
});

afterEach(() => {
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
});

describe("proxyGraphqlRequest", () => {
  it("forwards GraphQL and bearer authorization while preserving the upstream status and payload", async () => {
    const body = { query: "query Health { health { status } }", variables: {}, operationName: "Health" };
    const payload = { errors: [{ message: "Unauthorized" }] };
    const request = new Request("https://web.example.test/api/graphql", {
      body: JSON.stringify(body),
      headers: { authorization: "Bearer test-token", cookie: "unrelated=value" },
      method: "POST",
    });
    FETCH.mockResolvedValue(Response.json(payload, { status: 401 }));

    const response = await proxyGraphqlRequest(request);

    const [url, options] = FETCH.mock.calls[0]!;
    expect(url).toBe("https://gateway.example.test/graphql");
    expect(JSON.parse(String(options?.body))).toEqual(body);
    expect(new Headers(options?.headers).get("authorization")).toBe("Bearer test-token");
    expect(new Headers(options?.headers).has("cookie")).toBe(false);
    expect(options?.signal).toBe(request.signal);
    expect(response.status).toBe(401);
    expect(response.headers.get("cache-control")).toBe("no-store");
    expect(await response.json()).toEqual(payload);
  });

  it.each(["not-json", JSON.stringify({ query: " " })])(
    "rejects an invalid request before forwarding: %s",
    async (body) => {
      const request = new Request("https://web.example.test/api/graphql", { body, method: "POST" });

      await expect(proxyGraphqlRequest(request)).rejects.toMatchObject({ status: 400 });
      expect(FETCH).not.toHaveBeenCalled();
    },
  );

  it("maps upstream connection failures to a gateway error", async () => {
    FETCH.mockRejectedValue(new TypeError("Connection refused"));
    const request = new Request("https://web.example.test/api/graphql", {
      body: JSON.stringify({ query: "query Health { health { status } }" }),
      method: "POST",
    });

    await expect(proxyGraphqlRequest(request)).rejects.toMatchObject({
      message: "Gateway is unavailable.",
      status: 502,
    });
  });
});
