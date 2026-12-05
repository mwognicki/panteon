import { useLingui } from "@lingui/react/macro";
import {
  MeDocument,
  UpdateUserDocument,
  UpdateUserEmailDocument,
  UpdateUserPasswordDocument,
  UpdateUserSignalAppIdentifierDocument,
  UpdateUserTimezoneDocument,
} from "@panteon/web/generated/graphql";
import type { TMeQuery, TUpdateUserSignalAppIdentifierInput } from "@panteon/web/generated/graphql";
import { useLogout } from "@panteon/web/hooks/use-authentication";
import { useGraphqlMutation } from "@panteon/web/hooks/use-graphql";
import { useToaster } from "@panteon/web/hooks/use-toaster";
import { GraphqlError } from "@panteon/web/lib/graphql-error";
import { graphqlQueryOptions } from "@panteon/web/lib/graphql-options";
import { useQueryClient } from "@tanstack/react-query";
import { useRouter } from "@tanstack/react-router";

export function useAccountMutations() {
  const { t } = useLingui();
  const toaster = useToaster();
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
        toaster.create({
          type: "success",
          title: t`Your profile has been updated.`,
          closable: true,
        });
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
        toaster.create({
          type: "success",
          title: t`Your email address has been saved. Sign in again with the new address.`,
          closable: true,
        });
        // Logout has its own lifecycle: a cleanup failure must not retry a saved email.
        signOut.mutate();
      },
    },
  );

  const password = useGraphqlMutation(
    { query: UpdateUserPasswordDocument },
    {
      onError,
      onSuccess: ({ updateUserPassword }) => {
        if (!updateUserPassword)
          throw new GraphqlError("Password update rejected", { kind: "protocol" });
        toaster.create({
          type: "success",
          title: t`Your password has been updated.`,
          closable: true,
        });
      },
    },
  );

  const timezone = useGraphqlMutation(
    { query: UpdateUserTimezoneDocument },
    {
      onError,
      onSuccess: async ({ updateUserTimezone }) => {
        if (!updateUserTimezone)
          throw new GraphqlError("Time zone update rejected", { kind: "protocol" });
        toaster.create({
          type: "success",
          title: t`Your time zone has been updated.`,
          closable: true,
        });
        await queryClient.invalidateQueries({
          queryKey: graphqlQueryOptions(["me"], { query: MeDocument }).queryKey,
        });
      },
    },
  );

  const signal = useGraphqlMutation(
    { query: UpdateUserSignalAppIdentifierDocument },
    {
      onError,
      onSuccess: async ({ updateUserSignalAppIdentifier }) => {
        if (!updateUserSignalAppIdentifier)
          throw new GraphqlError("Signal identifier update rejected", { kind: "protocol" });
        toaster.create({
          type: "success",
          title: t`Your Signal identifier has been updated.`,
          closable: true,
        });
        await queryClient.invalidateQueries({
          queryKey: graphqlQueryOptions(["me"], { query: MeDocument }).queryKey,
        });
      },
    },
  );

  async function saveSignal(input: TUpdateUserSignalAppIdentifierInput) {
    await signal.mutateAsync({ input });
    const state = queryClient.getQueryState<TMeQuery>(
      graphqlQueryOptions(["me"], { query: MeDocument }).queryKey,
    );
    // Only replace the draft with Gateway's normalized value after a successful refresh.
    if (state?.status !== "success" || state.isInvalidated) return undefined;
    return state.data?.me.signalAppIdentifier;
  }

  return { profile, email, password, timezone, signal, saveSignal, signOut };
}
