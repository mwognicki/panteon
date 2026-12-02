// @vitest-environment node
import { HealthDocument, LoginWithPasswordDocument } from "@panteon/web/generated/graphql";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { GraphqlError } from "./graphql-error";
import { graphqlRequest } from "./graphql-request";

const FETCH = vi.fn<typeof fetch>();

beforeEach(() => {
  FETCH.mockReset();
  vi.stubGlobal("fetch", FETCH);
});

afterEach(() => vi.unstubAllGlobals());

describe("graphqlRequest", () => {
  it("sends typed variables, bearer authorization, and cancellation to the same-origin proxy", async () => {
    const signal = new AbortController().signal;
    const variables = { input: { email: "user@example.test", password: "test-password" } };
    const data = {
      loginWithPassword: {
        accessToken: "access",
        expiresIn: 900,
        refreshToken: "refresh",
        tokenType: "Bearer",
      },
    };
    FETCH.mockResolvedValue(Response.json({ data }));

    await expect(
      graphqlRequest({
        accessToken: "current-token",
        query: LoginWithPasswordDocument,
        signal,
        variables,
      }),
    ).resolves.toEqual(data);

    const [url, options] = FETCH.mock.calls[0]!;
    expect(url).toBe("/api/graphql");
    expect(JSON.parse(String(options?.body))).toEqual({
      query: LoginWithPasswordDocument.toString(),
      variables,
    });
    expect(new Headers(options?.headers).get("authorization")).toBe("Bearer current-token");
    expect(options?.signal).toBe(signal);
  });

  it.each([
    { status: 200, kind: "graphql" },
    { status: 401, kind: "http" },
  ])("retains GraphQL error details for HTTP $status", async ({ status, kind }) => {
    const errors = [{ message: "Authentication required", extensions: { code: "UNAUTHENTICATED" } }];
    FETCH.mockResolvedValue(Response.json({ data: null, errors }, { status }));

    await expect(graphqlRequest({ query: HealthDocument })).rejects.toMatchObject({
      errors,
      kind,
      status,
    });
  });

  it("rejects missing data with a protocol error", async () => {
    FETCH.mockResolvedValue(Response.json({}));

    await expect(graphqlRequest({ query: HealthDocument })).rejects.toMatchObject({ kind: "protocol" });
  });

  it.each([
    { status: 200, kind: "protocol" },
    { status: 502, kind: "http" },
  ])("classifies a non-JSON HTTP $status response", async ({ status, kind }) => {
    FETCH.mockResolvedValue(new Response("Unavailable", { status }));

    await expect(graphqlRequest({ query: HealthDocument })).rejects.toMatchObject({ kind, status });
  });

  it("wraps network failures while preserving their cause", async () => {
    const cause = new TypeError("Network unavailable");
    FETCH.mockRejectedValue(cause);

    await expect(graphqlRequest({ query: HealthDocument })).rejects.toMatchObject({
      cause,
      kind: "network",
      name: GraphqlError.name,
    });
  });

  it("preserves cancellation instead of reporting a network failure", async () => {
    const controller = new AbortController();
    const cause = new DOMException("Canceled", "AbortError");
    controller.abort();
    FETCH.mockRejectedValue(cause);

    await expect(
      graphqlRequest({ query: HealthDocument, signal: controller.signal }),
    ).rejects.toBe(cause);
  });
});
