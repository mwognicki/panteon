import type { GraphqlError } from "@panteon/web/lib/graphql-error";
import { graphqlRequest } from "@panteon/web/lib/graphql-request";
import type { IGraphqlOperation, TGraphqlRequest } from "@panteon/web/types/graphql";
import type { QueryKey } from "@tanstack/react-query";
import { mutationOptions, queryOptions } from "@tanstack/react-query";

/**
 * Share cached GraphQL results between components and browser prefetching.
 * The supplied key groups related reads; operation text and variables distinguish
 * individual entries. Use with `useQuery` or `queryClient.ensureQueryData` in the browser.
 * TanStack Query's cancellation signal reaches the request.
 *
 * @example
 * ```ts
 * import { HealthDocument } from "@panteon/web/generated/graphql";
 * import { useQuery } from "@tanstack/react-query";
 *
 * const health = useQuery(graphqlQueryOptions(["health"], { query: HealthDocument }));
 * ```
 */
export function graphqlQueryOptions<TResult, TVariables>(
  key: QueryKey,
  request: TGraphqlRequest<TResult, TVariables>,
) {
  return queryOptions<TResult, GraphqlError, TResult, QueryKey>({
    queryFn: ({ signal }) => graphqlRequest({ ...request, signal }),
    queryKey: ["graphql", ...key, request.query.toString(), request.variables ?? {}],
  });
}

/**
 * Connect a generated mutation to TanStack Query's pending and error lifecycle.
 * Supply variables when calling `mutate`, rather than when creating the options.
 * Invalidate affected queries in the caller's `onSuccess` callback.
 *
 * @example
 * ```ts
 * import { UpdateUserDocument } from "@panteon/web/generated/graphql";
 * import { useMutation } from "@tanstack/react-query";
 *
 * const update = useMutation(graphqlMutationOptions({ query: UpdateUserDocument, accessToken }));
 * update.mutate({ input: { firstname: "Ada" } });
 * ```
 */
export function graphqlMutationOptions<TResult, TVariables>(
  request: IGraphqlOperation<TResult, TVariables>,
) {
  return mutationOptions<TResult, GraphqlError, TVariables>({
    mutationFn: (variables: TVariables) => graphqlRequest({ ...request, variables }),
    mutationKey: ["graphql", request.query.toString()],
  });
}
