import { MeDocument, UpdateUserLocalizationDocument } from "@panteon/web/generated/graphql";
import type { TMeQuery } from "@panteon/web/generated/graphql";
import { GraphqlError } from "@panteon/web/lib/graphql-error";
import { graphqlMutationOptions, graphqlQueryOptions } from "@panteon/web/lib/graphql-options";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useRouteContext, useRouter } from "@tanstack/react-router";

export function useUserLocalization() {
  const { session } = useRouteContext({ from: "__root__" });
  const current = useQuery({
    ...graphqlQueryOptions(["me"], { query: MeDocument }),
    enabled: false,
    initialData: session?.isAuthenticated ? { me: session.user } : undefined,
  });
  const user = session?.isAuthenticated
    ? current.data?.me.id === session.user.id
      ? current.data.me
      : session.user
    : undefined;

  return { language: user?.language.app ?? "en", country: user?.country ?? "US" };
}

export function useUpdateUserLocalization() {
  const queryClient = useQueryClient();
  const router = useRouter();
  const key = graphqlQueryOptions(["me"], { query: MeDocument }).queryKey;

  return useMutation({
    ...graphqlMutationOptions({ query: UpdateUserLocalizationDocument }),
    onMutate: () => ({ userId: queryClient.getQueryData<TMeQuery>(key)?.me.id }),
    onSuccess: async ({ updateUserLocalization }, _variables, context) => {
      if (!updateUserLocalization) {
        throw new GraphqlError("Localization update rejected", { kind: "protocol" });
      }
      if (!context.userId || queryClient.getQueryData<TMeQuery>(key)?.me.id !== context.userId) {
        return;
      }
      await queryClient.invalidateQueries({ queryKey: key, exact: true });
    },
    onError: (error, _variables, context) => {
      if (!context?.userId || queryClient.getQueryData<TMeQuery>(key)?.me.id !== context.userId) {
        return;
      }
      if (
        error.status === 401 ||
        error.errors.some((entry) => entry.extensions?.code === "UNAUTHENTICATED")
      ) {
        void router.invalidate();
      }
    },
    retry: false,
  });
}
