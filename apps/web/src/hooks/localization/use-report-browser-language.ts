import { MeDocument } from "@panteon/web/generated/graphql";
import type { TMeQuery } from "@panteon/web/generated/graphql";
import { useBrowserEnvironment } from "@panteon/web/hooks/localization/use-browser-environment";
import { useUpdateUserLocalization } from "@panteon/web/hooks/localization/use-user-localization";
import { graphqlQueryOptions } from "@panteon/web/lib/graphql-options";
import type { ILanguageReportAttempt } from "@panteon/web/types/browser-environment.types";
import { useQueryClient } from "@tanstack/react-query";
import { useEffect, useRef } from "react";

export function useReportBrowserLanguage(
  user: TMeQuery["me"] | undefined,
  dataUpdatedAt: number,
  isDisabled = false,
) {
  const { language } = useBrowserEnvironment();
  const { mutate, isPending } = useUpdateUserLocalization();
  const queryClient = useQueryClient();
  const attempted = useRef<ILanguageReportAttempt | undefined>(undefined);

  useEffect(() => {
    if (!user || !language || isDisabled || isPending || user.language.browser === language) return;
    const key = graphqlQueryOptions(["me"], { query: MeDocument }).queryKey;
    if (queryClient.getQueryData<TMeQuery>(key)?.me.id !== user.id) return;

    // Retry a failed report after a fresh user projection, not on every render.
    if (
      attempted.current?.userId === user.id &&
      attempted.current.language === language &&
      attempted.current.dataUpdatedAt === dataUpdatedAt
    )
      return;

    attempted.current = { userId: user.id, language, dataUpdatedAt };
    mutate({ input: { language: { browser: language } } });
  }, [dataUpdatedAt, isDisabled, isPending, language, mutate, queryClient, user]);
}
