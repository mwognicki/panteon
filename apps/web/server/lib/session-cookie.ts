import type { IAuthenticationSession, TAuthenticationTokens } from "@panteon/web/server/types/auth";
import type { H3Event } from "nitro/h3";
import { deleteCookie, getCookie, setCookie } from "nitro/h3";

const SESSION_COOKIE_NAME = "panteon_session";
const SESSION_MAX_AGE = 60 * 60 * 24 * 7;

function cookieOptions() {
  return {
    httpOnly: true,
    path: "/",
    sameSite: "strict" as const,
    secure: process.env.NODE_ENV === "production",
  };
}

function preserveCookiesOnError(event: H3Event): void {
  // H3 uses a separate header collection for thrown errors and 4xx/5xx responses.
  event.res.errHeaders.delete("Set-Cookie");
  for (const cookie of event.res.headers.getSetCookie()) {
    event.res.errHeaders.append("Set-Cookie", cookie);
  }
}

export function clearSession(event: H3Event): void {
  deleteCookie(event, SESSION_COOKIE_NAME, cookieOptions());
  preserveCookiesOnError(event);
}

export function writeSession(
  event: H3Event,
  tokens: TAuthenticationTokens,
): IAuthenticationSession {
  const session = { tokens, expiresAt: Date.now() + tokens.expiresIn * 1000 };
  setCookie(event, SESSION_COOKIE_NAME, JSON.stringify(session), {
    ...cookieOptions(),
    maxAge: SESSION_MAX_AGE,
  });
  preserveCookiesOnError(event);
  return session;
}

export function readSession(event: H3Event): IAuthenticationSession | undefined {
  const cookie = getCookie(event, SESSION_COOKIE_NAME);
  if (!cookie) return;

  try {
    const session: unknown = JSON.parse(cookie);
    if (
      typeof session === "object" &&
      session !== null &&
      "expiresAt" in session &&
      typeof session.expiresAt === "number" &&
      Number.isFinite(session.expiresAt) &&
      "tokens" in session &&
      isAuthenticationTokens(session.tokens)
    ) {
      return { tokens: session.tokens, expiresAt: session.expiresAt };
    }
  } catch {
    // Malformed cookies have no session; Gateway remains the authentication authority.
  }
  clearSession(event);
}

export function isAuthenticationTokens(value: unknown): value is TAuthenticationTokens {
  return (
    typeof value === "object" &&
    value !== null &&
    "accessToken" in value &&
    typeof value.accessToken === "string" &&
    value.accessToken.length > 0 &&
    "refreshToken" in value &&
    typeof value.refreshToken === "string" &&
    value.refreshToken.length > 0 &&
    "tokenType" in value &&
    value.tokenType === "Bearer" &&
    "expiresIn" in value &&
    typeof value.expiresIn === "number" &&
    Number.isFinite(value.expiresIn) &&
    value.expiresIn > 0
  );
}
