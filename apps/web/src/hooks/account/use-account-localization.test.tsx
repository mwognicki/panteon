import { setupI18n } from "@lingui/core";
import { I18nProvider } from "@lingui/react";
import { AvailableLanguagesDocument, MeDocument } from "@panteon/web/generated/graphql";
import { useAccountLocalization } from "@panteon/web/hooks/account/use-account-localization";
import { graphqlQueryOptions } from "@panteon/web/lib/graphql-options";
import { messages } from "@panteon/web/locales/en/messages.po";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { act, cleanup, renderHook } from "@testing-library/react";
import type { ReactNode } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";

const { invalidate, createToast } = vi.hoisted(() => ({
  invalidate: vi.fn(),
  createToast: vi.fn(),
}));
vi.mock("@tanstack/react-router", () => ({ useRouter: () => ({ invalidate }) }));
vi.mock("@panteon/web/hooks/shared/use-toaster", () => ({
  useToaster: () => ({ create: createToast }),
}));
const CLIENTS = new Set<QueryClient>();
afterEach(() => {
  cleanup();
  CLIENTS.forEach((client) => client.clear());
  CLIENTS.clear();
  vi.unstubAllGlobals();
  vi.clearAllMocks();
});

function renderPreferences() {
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false, staleTime: Infinity } },
  });
  CLIENTS.add(client);
  const key = graphqlQueryOptions(["me"], { query: MeDocument }).queryKey;
  client.setQueryData(key, {
    me: {
      id: "user-1",
      createdAt: "2026-12-01T00:00:00Z",
      updatedAt: "2026-12-01T00:00:00Z",
      email: "user@example.com",
      isPrimary: true,
      firstname: null,
      lastname: null,
      country: "US",
      timezone: "UTC",
      signalAppIdentifier: null,
      language: { app: "en", preferred: "en", browser: "en" },
    },
  });
  client.setQueryData(
    graphqlQueryOptions(["available-languages"], { query: AvailableLanguagesDocument }).queryKey,
    { availableLanguages: [{ iso2: "en" }, { iso2: "pl" }] },
  );
  const i18n = setupI18n({ locale: "en", messages: { en: messages } });
  function wrapper({ children }: Readonly<{ children: ReactNode }>) {
    return (
      <I18nProvider i18n={i18n}>
        <QueryClientProvider client={client}>{children}</QueryClientProvider>
      </I18nProvider>
    );
  }
  return { ...renderHook(useAccountLocalization, { wrapper }), client, key };
}

describe("useAccountLocalization", () => {
  it.each([
    {
      name: "language",
      action: (hook: ReturnType<typeof useAccountLocalization>) => hook.saveLanguage("pl"),
      input: { language: { preferred: "pl" } },
      field: "updateUserLocalization",
      title: "Your language has been updated.",
    },
    {
      name: "country",
      action: (hook: ReturnType<typeof useAccountLocalization>) => hook.saveCountry("GQ"),
      input: { country: "GQ" },
      field: "updateUserLocalization",
      title: "Your country has been updated.",
    },
    {
      name: "time zone",
      action: (hook: ReturnType<typeof useAccountLocalization>) =>
        hook.saveTimezone("Europe/Warsaw"),
      input: { timezone: "Europe/Warsaw" },
      field: "updateUserTimezone",
      title: "Your time zone has been updated.",
    },
    {
      name: "time-zone removal",
      action: (hook: ReturnType<typeof useAccountLocalization>) => hook.saveTimezone(null),
      input: { timezone: null },
      field: "updateUserTimezone",
      title: "Your time zone has been updated.",
    },
  ])(
    "persists only $name and refreshes the current user",
    async ({ action, input, field, title }) => {
      const fetch = vi
        .fn<typeof globalThis.fetch>()
        .mockResolvedValue(Response.json({ data: { [field]: true } }));
      vi.stubGlobal("fetch", fetch);
      const { result, client, key } = renderPreferences();
      await act(async () => {
        await action(result.current);
      });
      expect(fetch).toHaveBeenCalledOnce();
      expect(JSON.parse(String(fetch.mock.calls[0]?.[1]?.body)).variables).toEqual({ input });
      expect(client.getQueryState(key)?.isInvalidated).toBe(true);
      expect(createToast).toHaveBeenCalledWith({ type: "success", title, closable: true });
    },
  );

  it.each([
    new Response(null, { status: 503 }),
    Response.json({ data: { updateUserTimezone: false } }),
  ])("keeps failed or rejected time-zone updates out of the success path", async (response) => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(response));
    const { result, client, key } = renderPreferences();
    await act(async () => {
      await expect(result.current.saveTimezone("Europe/Warsaw")).rejects.toThrow();
    });
    expect(client.getQueryState(key)?.isInvalidated).toBe(false);
    expect(createToast).not.toHaveBeenCalled();
  });
});
