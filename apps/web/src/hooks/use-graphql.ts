import type { GraphqlError } from "@panteon/web/lib/graphql-error";
import { graphqlMutationOptions, graphqlQueryOptions } from "@panteon/web/lib/graphql-options";
import type { IGraphqlOperation, TGraphqlRequest } from "@panteon/web/types/graphql";
import type { QueryKey, UseMutationOptions, UseQueryOptions } from "@tanstack/react-query";
import { useMutation, useQuery } from "@tanstack/react-query";

export function useGraphqlQuery<TResult, TVariables>(
  key: QueryKey,
  request: TGraphqlRequest<TResult, TVariables>,
  options?: Omit<UseQueryOptions<TResult, GraphqlError>, "queryKey" | "queryFn">,
) {
  return useQuery({ ...graphqlQueryOptions(key, request), ...options });
}

export function useGraphqlMutation<TResult, TVariables>(
  request: IGraphqlOperation<TResult, TVariables>,
  options?: Omit<
    UseMutationOptions<TResult, GraphqlError, TVariables>,
    "mutationKey" | "mutationFn"
  >,
) {
  return useMutation({ ...graphqlMutationOptions(request), ...options });
}
