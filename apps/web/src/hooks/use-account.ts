import {
  MeDocument,
  UpdateUserDocument,
  UpdateUserEmailDocument,
} from "@panteon/web/generated/graphql";
import { useLogout } from "@panteon/web/hooks/use-authentication";
import { useGraphqlMutation } from "@panteon/web/hooks/use-graphql";
import { GraphqlError } from "@panteon/web/lib/graphql-error";
import { graphqlQueryOptions } from "@panteon/web/lib/graphql-options";
import { useQueryClient } from "@tanstack/react-query";
import { useRouter } from "@tanstack/react-router";

export function useAccountMutations() {
  const queryClient = useQueryClient();
  const router = useRouter();
  const signOut = useLogout();

  function onError(error: GraphqlError) {
    if (
      error.status === 401 ||
      error.errors.some((item) => item.extensions?.code === "UNAUTHENTICATED")
    ) {
      void router.invalidate();
    }
  }

  const profile = useGraphqlMutation(
    { query: UpdateUserDocument },
    {
      onError,
      onSuccess: async ({ updateUser }) => {
        if (!updateUser) throw new GraphqlError("Profile update rejected", { kind: "protocol" });
        await queryClient.invalidateQueries({
          queryKey: graphqlQueryOptions(["me"], { query: MeDocument }).queryKey,
        });
      },
    },
  );
  const email = useGraphqlMutation(
    { query: UpdateUserEmailDocument },
    {
      onError,
      onSuccess: ({ updateUserEmail }) => {
        if (!updateUserEmail) throw new GraphqlError("Email update rejected", { kind: "protocol" });
        // Logout has its own lifecycle: a cleanup failure must not retry a saved email.
        signOut.mutate();
      },
    },
  );

  return { profile, email, signOut };
}
