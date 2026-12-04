import type { TLoginWithPasswordMutation } from "@panteon/web/generated/graphql";

export type TAuthenticationTokens = TLoginWithPasswordMutation["loginWithPassword"];

export interface IAuthenticationSession {
  tokens: TAuthenticationTokens;
  expiresAt: number;
}
