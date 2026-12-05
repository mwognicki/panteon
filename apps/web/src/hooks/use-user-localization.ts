import { MeDocument, UpdateUserLocalizationDocument } from "@panteon/web/generated/graphql";
import type { TMeQuery } from "@panteon/web/generated/graphql";
import { GraphqlError } from "@panteon/web/lib/graphql-error";
import { graphqlMutationOptions, graphqlQueryOptions } from "@panteon/web/lib/graphql-options";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useRouter } from "@tanstack/react-router";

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
