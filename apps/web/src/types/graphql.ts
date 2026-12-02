import type { TypedDocumentString } from "@panteon/web/generated/graphql";
import type { GraphQLFormattedError } from "graphql";

export interface IGraphqlOperation<TResult, TVariables> {
  query: TypedDocumentString<TResult, TVariables>;
  accessToken?: string;
  signal?: AbortSignal;
}

export type TGraphqlRequest<TResult, TVariables> = IGraphqlOperation<TResult, TVariables> &
  (
    | { variables: TVariables }
    | (TVariables extends Record<string, never> ? { variables?: TVariables } : never)
  );

export type TGraphqlResponseError = Pick<GraphQLFormattedError, "message" | "extensions">;

export type TGraphqlErrorKind = "network" | "http" | "graphql" | "protocol";

export interface IGraphqlErrorOptions {
  kind: TGraphqlErrorKind;
  status?: number;
  errors?: readonly TGraphqlResponseError[];
  cause?: unknown;
}
