import type { TMeQuery } from "@panteon/web/generated/graphql";

export type TAuthenticationState =
  { isAuthenticated: false } | { isAuthenticated: true; expiresAt: number; user: TMeQuery["me"] };
