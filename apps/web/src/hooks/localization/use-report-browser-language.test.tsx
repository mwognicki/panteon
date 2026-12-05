import { MeDocument } from "@panteon/web/generated/graphql";
import type {
  TMeQuery,
  TUpdateUserLocalizationMutationVariables,
} from "@panteon/web/generated/graphql";
import { useReportBrowserLanguage } from "@panteon/web/hooks/localization/use-report-browser-language";
import { graphqlQueryOptions } from "@panteon/web/lib/graphql-options";
import { QueryClient, QueryClientProvider, useQuery } from "@tanstack/react-query";
import { act, cleanup, fireEvent, renderHook, waitFor } from "@testing-library/react";
import { StrictMode } from "react";
import type { ReactNode } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";

const { invalidate } = vi.hoisted(() => ({ invalidate: vi.fn().mockResolvedValue(undefined) }));
vi.mock("@tanstack/react-router", () => ({ useRouter: () => ({ invalidate }) }));

const USER: TMeQuery["me"] = {
  country: "GQ",
  createdAt: "2026-12-01T00:00:00Z",
  email: "person@example.com",
  firstname: null,
  id: "user-1",
  isPrimary: true,
  language: { app: "en", browser: "en", preferred: "en" },
  lastname: null,
  signalAppIdentifier: null,
  timezone: "UTC",
  updatedAt: "2026-12-01T00:00:00Z",
};
const OPTIONS = graphqlQueryOptions(["me"], { query: MeDocument });
const CLIENTS = new Set<QueryClient>();

function renderReporter(user = USER, isDisabled = false) {
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false, staleTime: Infinity } },
  });
  CLIENTS.add(client);
  function wrapper({ children }: Readonly<{ children: ReactNode }>) {
    return (
      <StrictMode>
        <QueryClientProvider client={client}>{children}</QueryClientProvider>
      </StrictMode>
    );
  }
  const view = renderHook(
    ({ disabled }) => {
      const current = useQuery({ ...OPTIONS, initialData: { me: user }, initialDataUpdatedAt: 1 });
      useReportBrowserLanguage(current.data?.me, current.dataUpdatedAt, disabled);
      return current;
    },
    { wrapper, initialProps: { disabled: isDisabled } },
  );
  return { ...view, client };
}

function requestBody(init?: RequestInit) {
  return JSON.parse(String(init?.body)) as {
    query: string;
    variables: TUpdateUserLocalizationMutationVariables;
  };
}

function userResponse(browser: string | null, user = USER) {
  return Response.json({ data: { me: { ...user, language: { ...user.language, browser } } } });
}

afterEach(() => {
  cleanup();
  for (const client of CLIENTS) client.clear();
  CLIENTS.clear();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
  invalidate.mockClear();
});

describe("useReportBrowserLanguage", () => {
  it("reports only browser language once and refreshes the shared projection without changing preferred language or country", async () => {
    vi.spyOn(navigator, "languages", "get").mockReturnValue(["pl-PL"]);
    const fetch = vi
      .fn<typeof globalThis.fetch>()
      .mockImplementation(async (_url, init) =>
        requestBody(init).query.includes("UpdateUserLocalization")
          ? Response.json({ data: { updateUserLocalization: true } })
          : userResponse("pl"),
      );
    vi.stubGlobal("fetch", fetch);
    const { client, rerender } = renderReporter();

    await waitFor(() =>
      expect(client.getQueryData(OPTIONS.queryKey)?.me.language.browser).toBe("pl"),
    );
    expect(requestBody(fetch.mock.calls[0]?.[1]).variables).toEqual({
      input: { language: { browser: "pl" } },
    });
    expect(client.getQueryData(OPTIONS.queryKey)?.me).toMatchObject({
      country: "GQ",
      language: { app: "en", preferred: "en" },
    });
    rerender({ disabled: false });
    fireEvent.focus(window);
    expect(fetch).toHaveBeenCalledTimes(2);
  });

  it("does not write an unchanged or unavailable browser language", () => {
    let languages = ["en-GB"];
    vi.spyOn(navigator, "languages", "get").mockImplementation(() => languages);
    const fetch = vi.fn<typeof globalThis.fetch>();
    vi.stubGlobal("fetch", fetch);
    const { client } = renderReporter();
    languages = ["fil-PH"];
    fireEvent(window, new Event("languagechange"));
    expect(fetch).not.toHaveBeenCalled();
    expect(client.getQueryData(OPTIONS.queryKey)?.me.language.browser).toBe("en");
  });

  it("pauses reporting during sign-out", async () => {
    vi.spyOn(navigator, "languages", "get").mockReturnValue(["pl-PL"]);
    const fetch = vi
      .fn<typeof globalThis.fetch>()
      .mockImplementation(async (_url, init) =>
        requestBody(init).query.includes("UpdateUserLocalization")
          ? Response.json({ data: { updateUserLocalization: true } })
          : userResponse("pl"),
      );
    vi.stubGlobal("fetch", fetch);
    const { client, rerender } = renderReporter(USER, true);
    expect(fetch).not.toHaveBeenCalled();
    rerender({ disabled: false });
    await waitFor(() =>
      expect(client.getQueryData(OPTIONS.queryKey)?.me.language.browser).toBe("pl"),
    );
  });

  it("rechecks the current session after an authentication rejection without repeatedly reporting", async () => {
    vi.spyOn(navigator, "languages", "get").mockReturnValue(["pl-PL"]);
    const fetch = vi
      .fn<typeof globalThis.fetch>()
      .mockResolvedValue(
        Response.json(
          { errors: [{ message: "Unauthorized", extensions: { code: "UNAUTHENTICATED" } }] },
          { status: 401 },
        ),
      );
    vi.stubGlobal("fetch", fetch);
    const { client, rerender } = renderReporter();
    await waitFor(() => expect(invalidate).toHaveBeenCalledOnce());
    await waitFor(() => expect(client.isMutating()).toBe(0));
    await act(async () => rerender({ disabled: false }));
    expect(fetch).toHaveBeenCalledOnce();
  });

  it.each(["request failure", "rejected update"])(
    "retries a %s after a fresh projection without a render-driven loop",
    async (failure) => {
      vi.spyOn(navigator, "languages", "get").mockReturnValue(["pl-PL"]);
      let reports = 0;
      let browser = "en";
      const fetch = vi.fn<typeof globalThis.fetch>().mockImplementation(async (_url, init) => {
        if (!requestBody(init).query.includes("UpdateUserLocalization"))
          return userResponse(browser);
        reports += 1;
        if (reports === 1)
          return failure === "request failure"
            ? new Response(null, { status: 503 })
            : Response.json({ data: { updateUserLocalization: false } });
        browser = "pl";
        return Response.json({ data: { updateUserLocalization: true } });
      });
      vi.stubGlobal("fetch", fetch);
      const { client, rerender } = renderReporter();
      await waitFor(() =>
        expect(client.getMutationCache().getAll().at(-1)?.state.status).toBe("error"),
      );
      await act(async () => rerender({ disabled: false }));
      expect(reports).toBe(1);
      await act(async () => {
        await client.refetchQueries({ queryKey: OPTIONS.queryKey, exact: true });
      });
      await waitFor(() =>
        expect(client.getQueryData(OPTIONS.queryKey)?.me.language.browser).toBe("pl"),
      );
      expect(reports).toBe(2);
    },
  );

  it("reports the latest browser language after an in-flight report finishes", async () => {
    let languages = ["pl-PL"];
    vi.spyOn(navigator, "languages", "get").mockImplementation(() => languages);
    let resolveFirst!: (response: Response) => void;
    const first = new Promise<Response>((resolve) => {
      resolveFirst = resolve;
    });
    const reported: (string | null | undefined)[] = [];
    let browser = "en";
    const fetch = vi.fn<typeof globalThis.fetch>().mockImplementation(async (_url, init) => {
      const body = requestBody(init);
      if (!body.query.includes("UpdateUserLocalization")) return userResponse(browser);
      reported.push(body.variables.input.language?.browser);
      if (reported.length === 1) return first;
      browser = body.variables.input.language?.browser ?? "en";
      return Response.json({ data: { updateUserLocalization: true } });
    });
    vi.stubGlobal("fetch", fetch);
    const { client } = renderReporter();
    await waitFor(() => expect(reported).toEqual(["pl"]));
    languages = ["de-DE"];
    fireEvent(window, new Event("languagechange"));
    languages = ["fr-FR"];
    fireEvent(window, new Event("languagechange"));
    expect(reported).toEqual(["pl"]);
    await act(async () => {
      browser = "pl";
      resolveFirst(Response.json({ data: { updateUserLocalization: true } }));
    });
    await waitFor(() =>
      expect(client.getQueryData(OPTIONS.queryKey)?.me.language.browser).toBe("fr"),
    );
    expect(reported).toEqual(["pl", "fr"]);
  });

  it.each(["success", "authentication rejection"])(
    "ignores a previous account's late %s",
    async (outcome) => {
      vi.spyOn(navigator, "languages", "get").mockReturnValue(["pl-PL"]);
      let resolveFirst!: (response: Response) => void;
      const first = new Promise<Response>((resolve) => {
        resolveFirst = resolve;
      });
      const other = {
        ...USER,
        country: "PL",
        id: "user-2",
        language: { ...USER.language, browser: "pl" },
      };
      const fetch = vi
        .fn<typeof globalThis.fetch>()
        .mockImplementationOnce(() => first)
        .mockImplementation(async () => userResponse("pl", other));
      vi.stubGlobal("fetch", fetch);
      const { client } = renderReporter();
      await waitFor(() => expect(fetch).toHaveBeenCalledOnce());
      act(() => {
        client.setQueryData(OPTIONS.queryKey, { me: other });
      });
      await act(async () =>
        resolveFirst(
          outcome === "success"
            ? Response.json({ data: { updateUserLocalization: true } })
            : Response.json(
                { errors: [{ message: "Unauthorized", extensions: { code: "UNAUTHENTICATED" } }] },
                { status: 401 },
              ),
        ),
      );
      await waitFor(() => expect(client.isMutating()).toBe(0));
      expect(fetch).toHaveBeenCalledOnce();
      expect(invalidate).not.toHaveBeenCalled();
      expect(client.getQueryData(OPTIONS.queryKey)?.me).toEqual(other);
    },
  );

  it("reports the same browser language for a new account even when projection freshness is unchanged", async () => {
    vi.spyOn(navigator, "languages", "get").mockReturnValue(["pl-PL"]);
    const other = { ...USER, id: "user-2" };
    const fetch = vi
      .fn<typeof globalThis.fetch>()
      .mockResolvedValueOnce(new Response(null, { status: 503 }))
      .mockImplementation(async (_url, init) =>
        requestBody(init).query.includes("UpdateUserLocalization")
          ? Response.json({ data: { updateUserLocalization: true } })
          : userResponse("pl", other),
      );
    vi.stubGlobal("fetch", fetch);
    const { client } = renderReporter();
    await waitFor(() =>
      expect(client.getMutationCache().getAll().at(-1)?.state.status).toBe("error"),
    );
    act(() => {
      client.setQueryData(OPTIONS.queryKey, { me: other }, { updatedAt: 1 });
    });
    await waitFor(() =>
      expect(client.getQueryData(OPTIONS.queryKey)?.me.language.browser).toBe("pl"),
    );
    expect(client.getQueryData(OPTIONS.queryKey)?.me.id).toBe("user-2");
    expect(fetch).toHaveBeenCalledTimes(3);
  });
});
