import type { TAuthenticationState } from "@panteon/web/types/auth";
import { createServerFn } from "@tanstack/react-start";
import { appendResponseHeader, getRequest, setResponseHeader } from "@tanstack/react-start/server";

export const getAuthenticationState = createServerFn({ method: "GET" }).handler(
  async (): Promise<TAuthenticationState> => {
    const { default: sessionHandler } = await import("@panteon/web/server/api/auth/session.get");
    const request = getRequest();
    const response = await sessionHandler.fetch(
      new Request(new URL("/api/auth/session", request.url), {
        headers: { Cookie: request.headers.get("cookie") ?? "" },
        signal: request.signal,
      }),
    );

    setResponseHeader("Cache-Control", "no-store");
    for (const cookie of response.headers.getSetCookie()) {
      appendResponseHeader("Set-Cookie", cookie);
    }
    if (!response.ok) throw new Error("Unable to check the current session.");
    return response.json();
  },
);
