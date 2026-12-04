import {
  LoginWithPasswordDocument,
  MeDocument,
  RefreshAccessTokenDocument,
} from "@panteon/web/generated/graphql";
import { GraphqlError } from "@panteon/web/lib/graphql-error";
import { graphqlRequest } from "@panteon/web/lib/graphql-request";
import { gatewayGraphqlEndpoint } from "@panteon/web/server/lib/gateway-endpoint";
import {
  clearSession,
  isAuthenticationTokens,
  readSession,
  writeSession,
} from "@panteon/web/server/lib/session-cookie";
import type { IAuthenticationSession } from "@panteon/web/server/types/auth";
import type { TAuthenticationState } from "@panteon/web/types/auth";
import type { H3Event } from "nitro/h3";
import { HTTPError, readBody } from "nitro/h3";

function preventCaching(event: H3Event): void {
  event.res.headers.set("Cache-Control", "no-store");
  event.res.errHeaders.set("Cache-Control", "no-store");
}

function isUnauthenticated(error: unknown): boolean {
  return (
    (error instanceof HTTPError && error.status === 401) ||
    (error instanceof GraphqlError &&
      (error.status === 401 ||
        error.errors.some((entry) => entry.extensions?.code === "UNAUTHENTICATED")))
  );
}

function throwGatewayFailure(error: unknown): never {
  if (!(error instanceof GraphqlError)) throw error;
  if (isUnauthenticated(error)) {
    throw new HTTPError({ status: 401, message: "Authentication failed." });
  }
  if (
    error.status === 400 ||
    error.errors.some((entry) => entry.extensions?.code === "VALIDATION_ERROR")
  ) {
    throw new HTTPError({ status: 400, message: "Invalid authentication request." });
  }
  throw new HTTPError({
    status: 502,
    message: error.kind === "network" ? "Gateway is unavailable." : "Gateway request failed.",
  });
}

export async function login(event: H3Event) {
  preventCaching(event);
  const input = await readBody<unknown>(event);
  if (
    typeof input !== "object" ||
    input === null ||
    !("email" in input) ||
    typeof input.email !== "string" ||
    !input.email.trim() ||
    !("password" in input) ||
    typeof input.password !== "string" ||
    !input.password
  ) {
    throw new HTTPError({ status: 400, message: "Email and password are required." });
  }

  try {
    const result = await graphqlRequest(
      {
        query: LoginWithPasswordDocument,
        variables: { input: { email: input.email, password: input.password } },
        signal: event.req.signal,
      },
      gatewayGraphqlEndpoint(),
    );
    if (!isAuthenticationTokens(result.loginWithPassword)) {
      throw new HTTPError({ status: 502, message: "Gateway returned an invalid session." });
    }
    writeSession(event, result.loginWithPassword);
    return { ok: true };
  } catch (error) {
    throwGatewayFailure(error);
  }
}

export async function resolveSession(event: H3Event): Promise<IAuthenticationSession | undefined> {
  preventCaching(event);
  const session = readSession(event);
  if (!session || session.expiresAt > Date.now()) return session;

  try {
    const result = await graphqlRequest(
      {
        query: RefreshAccessTokenDocument,
        variables: { input: { refreshToken: session.tokens.refreshToken } },
        signal: event.req.signal,
      },
      gatewayGraphqlEndpoint(),
    );
    if (!isAuthenticationTokens(result.refreshAccessToken)) {
      throw new HTTPError({ status: 502, message: "Gateway returned an invalid session." });
    }
    return writeSession(event, result.refreshAccessToken);
  } catch (error) {
    if (isUnauthenticated(error)) {
      clearSession(event);
      throw new HTTPError({ status: 401, message: "Authentication failed." });
    }
    throwGatewayFailure(error);
  }
}

export async function checkSession(event: H3Event): Promise<TAuthenticationState> {
  try {
    const session = await resolveSession(event);
    if (!session) return { isAuthenticated: false as const };

    const result = await graphqlRequest(
      { query: MeDocument, accessToken: session.tokens.accessToken, signal: event.req.signal },
      gatewayGraphqlEndpoint(),
    );
    if (!result.me?.id) {
      throw new HTTPError({ status: 502, message: "Gateway returned an invalid user." });
    }
    return { isAuthenticated: true, expiresAt: session.expiresAt, user: result.me };
  } catch (error) {
    if (isUnauthenticated(error)) {
      clearSession(event);
      return { isAuthenticated: false as const };
    }
    throwGatewayFailure(error);
  }
}

export function logout(event: H3Event) {
  preventCaching(event);
  clearSession(event);
  return { ok: true };
}
