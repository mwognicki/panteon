import type { TLoginWithPasswordMutationVariables, TMeQuery } from "@panteon/web/generated/graphql";

export type TAuthenticationState =
  { isAuthenticated: false } | { isAuthenticated: true; expiresAt: number; user: TMeQuery["me"] };

export interface ILoginFormProps {
  onSubmit: (input: TLoginWithPasswordMutationVariables["input"]) => Promise<void>;
  isPending: boolean;
  error?: string;
}
