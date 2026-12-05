import { useLingui } from "@lingui/react/macro";
import { AppDocument } from "@panteon/web/components/layout/AppDocument";
import { MeDocument } from "@panteon/web/generated/graphql";
import type { TMeQuery } from "@panteon/web/generated/graphql";
import { useCountryFormatting } from "@panteon/web/hooks/localization/use-country-formatting";
import { graphqlQueryOptions } from "@panteon/web/lib/graphql-options";
import type { TAuthenticationState } from "@panteon/web/types/auth";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { act, cleanup, waitFor } from "@testing-library/react";
import { hydrateRoot } from "react-dom/client";
import { renderToString } from "react-dom/server";
import { afterEach, describe, expect, it, vi } from "vitest";

const context = vi.hoisted(() => ({ session: undefined as TAuthenticationState | undefined }));
vi.mock("@tanstack/react-router", () => ({
  HeadContent: () => null,
  Scripts: () => null,
  useRouteContext: () => context,
  useRouter: () => ({ invalidate: vi.fn() }),
}));
const USER: TMeQuery["me"] = {
  country: "GQ",
  createdAt: "2026-12-01T00:00:00Z",
  email: "user@example.com",
  firstname: null,
  id: "user-1",
  isPrimary: true,
  language: { app: "pl", browser: "pl", preferred: null },
  lastname: null,
  signalAppIdentifier: null,
  timezone: null,
  updatedAt: "2026-12-01T00:00:00Z",
};
const CLIENTS = new Set<QueryClient>();
function client() {
  const value = new QueryClient();
  CLIENTS.add(value);
  return value;
}
function Probe() {
  const { t } = useLingui();
  return (
    <p data-testid="localized-values">
      {t`Account`} {useCountryFormatting().number(12345.67)}
    </p>
  );
}
afterEach(() => {
  cleanup();
  CLIENTS.forEach((value) => value.clear());
  CLIENTS.clear();
});

describe("AppDocument", () => {
  it("seeds server and hydration preferences from the session when the query cache is empty", () => {
    context.session = { isAuthenticated: true, expiresAt: 1, user: USER };
    const html = renderToString(
      <QueryClientProvider client={client()}>
        <AppDocument>
          <Probe />
        </AppDocument>
      </QueryClientProvider>,
    );
    expect(html).toContain('<html lang="pl" dir="ltr">');
    expect(html).toContain("Konto");
    expect(html).toContain("12.345,67");
  });

  it("hydrates without changing locale and follows refreshed preferences and identity changes", async () => {
    context.session = { isAuthenticated: true, expiresAt: 1, user: USER };
    const app = (queryClient: QueryClient) => (
      <QueryClientProvider client={queryClient}>
        <AppDocument>
          <Probe />
        </AppDocument>
      </QueryClientProvider>
    );
    const html = renderToString(app(client()));
    document.open();
    document.write(html);
    document.close();
    const queryClient = client();
    const recover = vi.fn();
    let root!: ReturnType<typeof hydrateRoot>;
    await act(async () => {
      root = hydrateRoot(document, app(queryClient), { onRecoverableError: recover });
    });
    try {
      expect(document.documentElement.lang).toBe("pl");
      expect(recover).not.toHaveBeenCalled();
      act(() => {
        queryClient.setQueryData(graphqlQueryOptions(["me"], { query: MeDocument }).queryKey, {
          me: { ...USER, country: "PL", language: { ...USER.language, app: "en" } },
        });
      });
      await waitFor(() => expect(document.documentElement.lang).toBe("en"));
      expect(document.querySelector('[data-testid="localized-values"]')?.textContent).toBe(
        "Account 12 345,67",
      );

      context.session = {
        isAuthenticated: true,
        expiresAt: 1,
        user: { ...USER, country: "US", id: "user-2" },
      };
      await act(async () => root.render(app(queryClient)));
      expect(document.documentElement.lang).toBe("pl");
      expect(document.querySelector('[data-testid="localized-values"]')?.textContent).toBe(
        "Konto 12,345.67",
      );

      context.session = { isAuthenticated: false };
      await act(async () => root.render(app(queryClient)));
      expect(document.documentElement.lang).toBe("en");
      expect(document.querySelector('[data-testid="localized-values"]')?.textContent).toBe(
        "Account 12,345.67",
      );
    } finally {
      await act(async () => root.unmount());
    }
  });
});
