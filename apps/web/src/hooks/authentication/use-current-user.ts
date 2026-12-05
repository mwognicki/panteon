import { MeDocument } from "@panteon/web/generated/graphql";
import { useGraphqlQuery } from "@panteon/web/hooks/shared/use-graphql";
import { GraphqlError } from "@panteon/web/lib/graphql-error";
import { useRouteContext, useRouter } from "@tanstack/react-router";
import { useEffect } from "react";

export function useCurrentUser() {
  const { session } = useRouteContext({ from: "__root__" });
  const user = useGraphqlQuery(
    ["me"],
    { query: MeDocument },
    {
      initialData: session.isAuthenticated ? { me: session.user } : undefined,
    },
  );
  const router = useRouter();

  useEffect(() => {
    if (
      user.error instanceof GraphqlError &&
      (user.error.status === 401 ||
        user.error.errors.some((error) => error.extensions?.code === "UNAUTHENTICATED"))
    ) {
      void router.invalidate();
    }
  }, [router, user.error]);

  return user;
}
