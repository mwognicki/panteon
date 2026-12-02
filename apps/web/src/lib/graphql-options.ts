import type { GraphqlError } from "@panteon/web/lib/graphql-error";
import type { IGraphqlOperation, TGraphqlRequest } from "@panteon/web/types/graphql";
import type { QueryKey } from "@tanstack/react-query";
import { mutationOptions, queryOptions } from "@tanstack/react-query";

import { graphqlRequest } from "./graphql-request";

export function graphqlQueryOptions<TResult, TVariables>(
  key: QueryKey,
  request: TGraphqlRequest<TResult, TVariables>,
) {
  return queryOptions<TResult, GraphqlError, TResult, QueryKey>({
    queryFn: ({ signal }) => graphqlRequest({ ...request, signal }),
    queryKey: ["graphql", ...key, request.query.toString(), request.variables ?? {}],
  });
}

export function graphqlMutationOptions<TResult, TVariables>(
  request: IGraphqlOperation<TResult, TVariables>,
) {
  return mutationOptions<TResult, GraphqlError, TVariables>({
    mutationFn: (variables: TVariables) => graphqlRequest({ ...request, variables }),
    mutationKey: ["graphql", request.query.toString()],
  });
}
