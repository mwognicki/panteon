import type { ToastOptions } from "@chakra-ui/react";
import { setupI18n } from "@lingui/core";
import { I18nProvider } from "@lingui/react";
import { MeDocument } from "@panteon/web/generated/graphql";
import type { TMeQuery } from "@panteon/web/generated/graphql";
import { graphqlQueryOptions } from "@panteon/web/lib/graphql-options";
import { messages } from "@panteon/web/locales/en/messages.po";
import { QueryClient, QueryClientProvider, QueryObserver } from "@tanstack/react-query";
import { act, cleanup, renderHook, waitFor } from "@testing-library/react";
import type { ReactNode } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { useAccountMutations } from "./use-account-crud";

const { navigate, invalidate, createToast } = vi.hoisted(() => ({
  navigate: vi.fn().mockResolvedValue(undefined),
  invalidate: vi.fn().mockResolvedValue(undefined),
  createToast: vi.fn<(options: ToastOptions) => string>().mockReturnValue("success"),
}));
vi.mock("@tanstack/react-router", () => ({ useRouter: () => ({ navigate, invalidate }) }));
vi.mock("@panteon/web/hooks/use-toaster", () => ({ useToaster: () => ({ create: createToast }) }));

const USER: TMeQuery["me"] = {
  country: "GQ",
  createdAt: "2026-12-01T00:00:00Z",
  email: "person@example.com",
  firstname: "Ada",
  id: "profile-1",
  isPrimary: true,
  lastname: null,
  language: { app: "en", browser: null, preferred: "en" },
  signalAppIdentifier: "old.01",
  timezone: "UTC",
  updatedAt: "2026-12-01T00:00:00Z",
};

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
  vi.clearAllMocks();
});

function renderMutations() {
  const client = new QueryClient({ defaultOptions: { mutations: { retry: false } } });
  const i18n = setupI18n({ locale: "en", messages: { en: messages } });
  function wrapper({ children }: Readonly<{ children: ReactNode }>) {
    return (
      <I18nProvider i18n={i18n}>
        <QueryClientProvider client={client}>{children}</QueryClientProvider>
      </I18nProvider>
    );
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
    client.setQueryData(key, {
      me: {
        country: "GQ",
        id: "profile-1",
        createdAt: "2026-12-01T00:00:00Z",
        updatedAt: "2026-12-01T00:00:00Z",
        email: "person@example.com",
        isPrimary: true,
        firstname: "Ada",
        lastname: null,
        language: { app: "en", browser: null, preferred: "en" },
        timezone: null,
        signalAppIdentifier: null,
      },
    });
    client.setQueryData(["unrelated"], "unchanged");

    await act(async () => {
      await result.current.profile.mutateAsync({ input: { firstname: "Grace" } });
    });
    expect(client.getQueryState(key)?.isInvalidated).toBe(true);
    expect(client.getQueryState(["unrelated"])?.isInvalidated).toBe(false);
    expect(createToast).toHaveBeenCalledWith({
      type: "success",
      title: "Your profile has been updated.",
      closable: true,
    });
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
    expect(createToast).toHaveBeenCalledOnce();
  });

  it("does not announce success when the profile update fails", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(new Response(null, { status: 503 })));
    const { result } = renderMutations();
    await act(async () => {
      await expect(
        result.current.profile.mutateAsync({ input: { firstname: "Grace" } }),
      ).rejects.toThrow();
    });
    expect(createToast).not.toHaveBeenCalled();
  });

  it("announces a password update without logging out or refreshing identity", async () => {
    const fetch = vi
      .fn<typeof globalThis.fetch>()
      .mockResolvedValue(Response.json({ data: { updateUserPassword: true } }));
    vi.stubGlobal("fetch", fetch);
    const { result } = renderMutations();
    await act(async () => {
      await result.current.password.mutateAsync({
        input: {
          currentPassword: "Old-password1!",
          newPassword: "New-password2!",
          newPasswordConfirmation: "New-password2!",
        },
      });
    });
    expect(createToast).toHaveBeenCalledWith({
      type: "success",
      title: "Your password has been updated.",
      closable: true,
    });
    expect(fetch).toHaveBeenCalledOnce();
    expect(navigate).not.toHaveBeenCalled();
  });

  it.each(["Europe/Warsaw", null])(
    "saves time zone %s through the existing operation and refreshes the shared me query",
    async (timezone) => {
      const fetch = vi
        .fn<typeof globalThis.fetch>()
        .mockResolvedValue(Response.json({ data: { updateUserTimezone: true } }));
      vi.stubGlobal("fetch", fetch);
      const { result, client } = renderMutations();
      const key = graphqlQueryOptions(["me"], { query: MeDocument }).queryKey;
      client.setQueryData(key, { me: USER });
      client.setQueryData(["unrelated"], "unchanged");

      await act(async () => {
        await result.current.timezone.mutateAsync({ input: { timezone } });
      });
      expect(JSON.parse(String(fetch.mock.calls[0]?.[1]?.body))).toMatchObject({
        variables: { input: { timezone } },
      });
      expect(fetch.mock.calls[0]?.[0]).toBe("/api/graphql");
      expect(client.getQueryState(key)?.isInvalidated).toBe(true);
      expect(client.getQueryState(["unrelated"])?.isInvalidated).toBe(false);
      expect(createToast).toHaveBeenCalledWith({
        type: "success",
        title: "Your time zone has been updated.",
        closable: true,
      });
      expect(navigate).not.toHaveBeenCalled();
    },
  );

  it.each(["request failure", "rejected update"])(
    "does not announce success or invalidate me on a time zone %s",
    async (failure) => {
      vi.stubGlobal(
        "fetch",
        vi
          .fn()
          .mockResolvedValue(
            failure === "request failure"
              ? new Response(null, { status: 503 })
              : Response.json({ data: { updateUserTimezone: false } }),
          ),
      );
      const { result, client } = renderMutations();
      const key = graphqlQueryOptions(["me"], { query: MeDocument }).queryKey;
      client.setQueryData(key, { me: USER });

      await act(async () => {
        await expect(
          result.current.timezone.mutateAsync({ input: { timezone: "Europe/Warsaw" } }),
        ).rejects.toThrow();
      });
      expect(client.getQueryState(key)?.isInvalidated).toBe(false);
      expect(createToast).not.toHaveBeenCalled();
    },
  );

  it.each([
    { submitted: " ALICE.01 ", saved: "alice.01" },
    { submitted: " HTTPS://SIGNAL.ME/#EU/AbCd ", saved: "https://signal.me/#EU/AbCd" },
    { submitted: null, saved: null },
  ])(
    "returns the refreshed Signal value $saved after saving $submitted",
    async ({ submitted, saved }) => {
      const fetch = vi
        .fn<typeof globalThis.fetch>()
        .mockResolvedValueOnce(Response.json({ data: { updateUserSignalAppIdentifier: true } }))
        .mockResolvedValueOnce(
          Response.json({ data: { me: { ...USER, signalAppIdentifier: saved } } }),
        );
      vi.stubGlobal("fetch", fetch);
      const { result, client } = renderMutations();
      const options = graphqlQueryOptions(["me"], { query: MeDocument });
      client.setQueryData(options.queryKey, { me: USER });
      const observer = new QueryObserver(client, { ...options, staleTime: Infinity, retry: false });
      const unsubscribe = observer.subscribe(() => {});
      try {
        await act(async () => {
          expect(await result.current.saveSignal({ signalAppIdentifier: submitted })).toBe(saved);
        });
        expect(JSON.parse(String(fetch.mock.calls[0]?.[1]?.body))).toMatchObject({
          variables: { input: { signalAppIdentifier: submitted } },
        });
        expect(fetch).toHaveBeenCalledTimes(2);
        expect(client.getQueryData(options.queryKey)?.me.signalAppIdentifier).toBe(saved);
        expect(createToast).toHaveBeenCalledWith({
          type: "success",
          title: "Your Signal identifier has been updated.",
          closable: true,
        });
        expect(navigate).not.toHaveBeenCalled();
      } finally {
        unsubscribe();
      }
    },
  );

  it.each(["request failure", "validation failure", "rejected update"])(
    "keeps the existing projection and does not announce a Signal save on %s",
    async (failure) => {
      const response =
        failure === "request failure"
          ? new Response(null, { status: 503 })
          : failure === "validation failure"
            ? Response.json({
                errors: [
                  { message: "Input validation failed.", extensions: { code: "VALIDATION_ERROR" } },
                ],
              })
            : Response.json({ data: { updateUserSignalAppIdentifier: false } });
      vi.stubGlobal("fetch", vi.fn().mockResolvedValue(response));
      const { result, client } = renderMutations();
      const key = graphqlQueryOptions(["me"], { query: MeDocument }).queryKey;
      client.setQueryData(key, { me: USER });
      await act(async () => {
        await expect(result.current.saveSignal({ signalAppIdentifier: "draft" })).rejects.toThrow();
      });
      expect(client.getQueryState(key)?.isInvalidated).toBe(false);
      expect(client.getQueryData(key)?.me.signalAppIdentifier).toBe("old.01");
      expect(createToast).not.toHaveBeenCalled();
    },
  );

  it("does not return a stale Signal identifier when a successful save cannot refresh me", async () => {
    vi.stubGlobal(
      "fetch",
      vi
        .fn()
        .mockResolvedValueOnce(Response.json({ data: { updateUserSignalAppIdentifier: true } }))
        .mockResolvedValueOnce(new Response(null, { status: 503 })),
    );
    const { result, client } = renderMutations();
    const options = graphqlQueryOptions(["me"], { query: MeDocument });
    client.setQueryData(options.queryKey, { me: USER });
    const observer = new QueryObserver(client, { ...options, staleTime: Infinity, retry: false });
    const unsubscribe = observer.subscribe(() => {});
    try {
      await act(async () => {
        expect(
          await result.current.saveSignal({ signalAppIdentifier: " ALICE.01 " }),
        ).toBeUndefined();
      });
      expect(result.current.signal.isSuccess).toBe(true);
      expect(client.getQueryState(options.queryKey)?.status).toBe("error");
    } finally {
      unsubscribe();
    }
  });
});
