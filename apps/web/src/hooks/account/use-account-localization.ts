import { msg } from "@lingui/core/macro";
import { useLingui } from "@lingui/react";
import {
  AvailableLanguagesDocument,
  MeDocument,
  UpdateUserTimezoneDocument,
} from "@panteon/web/generated/graphql";
import type { TMeQuery } from "@panteon/web/generated/graphql";
import { useGraphqlQuery } from "@panteon/web/hooks/shared/use-graphql";
import { useToaster } from "@panteon/web/hooks/shared/use-toaster";
import { useUpdateUserLocalization } from "@panteon/web/hooks/localization/use-user-localization";
import { GraphqlError } from "@panteon/web/lib/graphql-error";
import { graphqlMutationOptions, graphqlQueryOptions } from "@panteon/web/lib/graphql-options";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useRouter } from "@tanstack/react-router";

export function useAccountLocalization() {
  const { i18n } = useLingui();
  const toaster = useToaster();
  const client = useQueryClient();
  const router = useRouter();
  const key = graphqlQueryOptions(["me"], { query: MeDocument }).queryKey;
  const languages = useGraphqlQuery(["available-languages"], { query: AvailableLanguagesDocument });
  const language = useUpdateUserLocalization();
  const country = useUpdateUserLocalization();
  const timezone = useMutation({
    ...graphqlMutationOptions({ query: UpdateUserTimezoneDocument }),
    onMutate: () => ({ userId: client.getQueryData<TMeQuery>(key)?.me.id }),
    onSuccess: async ({ updateUserTimezone }, _variables, context) => {
      if (!updateUserTimezone)
        throw new GraphqlError("Time zone update rejected", { kind: "protocol" });
      if (context.userId && client.getQueryData<TMeQuery>(key)?.me.id === context.userId) {
        await client.invalidateQueries({ queryKey: key, exact: true });
      }
    },
    onError: (error, _variables, context) => {
      if (context?.userId !== client.getQueryData<TMeQuery>(key)?.me.id) return;
      if (
        error.status === 401 ||
        error.errors.some((entry) => entry.extensions?.code === "UNAUTHENTICATED")
      )
        void router.invalidate();
    },
    retry: false,
  });
  const isSaving = language.isPending || country.isPending || timezone.isPending;

  async function saveLanguage(preferred: string) {
    await language.mutateAsync({ input: { language: { preferred } } });
    toaster.create({
      type: "success",
      title: i18n._(msg`Your language has been updated.`),
      closable: true,
    });
  }
  async function saveCountry(code: string) {
    await country.mutateAsync({ input: { country: code } });
    toaster.create({
      type: "success",
      title: i18n._(msg`Your country has been updated.`),
      closable: true,
    });
  }
  async function saveTimezone(zone: string | null) {
    await timezone.mutateAsync({ input: { timezone: zone } });
    toaster.create({
      type: "success",
      title: i18n._(msg`Your time zone has been updated.`),
      closable: true,
    });
  }

  return {
    languages,
    language,
    country,
    timezone,
    isSaving,
    saveLanguage,
    saveCountry,
    saveTimezone,
  };
}
