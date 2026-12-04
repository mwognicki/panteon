import type { TMeQuery } from "@panteon/web/generated/graphql";
import { MeDocument } from "@panteon/web/generated/graphql";
import { getAuthenticationState } from "@panteon/web/lib/auth-session";
import { graphqlQueryOptions } from "@panteon/web/lib/graphql-options";
import type { QueryClient } from "@tanstack/react-query";

export async function loadAuthentication(queryClient: QueryClient) {
  const session = await getAuthenticationState();
  const key = graphqlQueryOptions(["me"], { query: MeDocument }).queryKey;
  const cached = queryClient.getQueryData<TMeQuery>(key);
  if (!session.isAuthenticated || cached?.me.id !== session.user.id) {
    queryClient.clear();
  }
  if (session.isAuthenticated) {
    queryClient.setQueryData<TMeQuery>(key, { me: session.user });
  }
  return { session };
}
