import { MeDocument } from "@panteon/web/generated/graphql";
import { graphqlQueryOptions } from "@panteon/web/lib/graphql-options";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { act, cleanup, renderHook, waitFor } from "@testing-library/react";
import type { ReactNode } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { useAccountMutations } from "./use-account";

const { navigate, invalidate } = vi.hoisted(() => ({
  navigate: vi.fn().mockResolvedValue(undefined),
  invalidate: vi.fn().mockResolvedValue(undefined),
}));
vi.mock("@tanstack/react-router", () => ({ useRouter: () => ({ navigate, invalidate }) }));

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
  vi.clearAllMocks();
});

function renderMutations() {
  const client = new QueryClient({ defaultOptions: { mutations: { retry: false } } });
  function wrapper({ children }: Readonly<{ children: ReactNode }>) {
    return <QueryClientProvider client={client}>{children}</QueryClientProvider>;
  }
  return { ...renderHook(useAccountMutations, { wrapper }), client };
}

describe("useAccountMutations", () => {
  it("invalidates the shared me query after a profile save", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue(Response.json({ data: { updateUser: true } })),
    );
    const { result, client } = renderMutations();
    const key = graphqlQueryOptions(["me"], { query: MeDocument }).queryKey;
    client.setQueryData(key, { me: { firstname: "Ada" } });
    client.setQueryData(["unrelated"], "unchanged");

    await act(async () => {
      await result.current.profile.mutateAsync({ input: { firstname: "Grace" } });
    });
    expect(client.getQueryState(key)?.isInvalidated).toBe(true);
    expect(client.getQueryState(["unrelated"])?.isInvalidated).toBe(false);
  });

  it("keeps email success separate from failed logout and clears caches after a cleanup retry", async () => {
    const fetch = vi
      .fn<typeof globalThis.fetch>()
      .mockResolvedValueOnce(Response.json({ data: { updateUserEmail: true } }))
      .mockResolvedValueOnce(new Response(null, { status: 503 }))
      .mockResolvedValueOnce(Response.json({ ok: true }));
    vi.stubGlobal("fetch", fetch);
    const { result, client } = renderMutations();
    client.setQueryData(["private-data"], "cached");

    await act(async () => {
      await result.current.email.mutateAsync({ input: { email: "new@example.com" } });
    });
    await waitFor(() => expect(result.current.signOut.isError).toBe(true));
    expect(result.current.email.isSuccess).toBe(true);
    expect(navigate).not.toHaveBeenCalled();

    await act(async () => {
      await result.current.signOut.mutateAsync();
    });
    expect(fetch.mock.calls.map(([url]) => url)).toEqual([
      "/api/graphql",
      "/api/auth/logout",
      "/api/auth/logout",
    ]);
    expect(client.getQueryData(["private-data"])).toBeUndefined();
    expect(navigate).toHaveBeenCalledWith({ to: "/login", replace: true });
  });
});
