import { graphqlCredentials } from "@panteon/web/lib/graphql-credentials";
import { GraphqlError } from "@panteon/web/lib/graphql-error";
import type { TGraphqlRequest, TGraphqlResponseError } from "@panteon/web/types/graphql";

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isResponseError(value: unknown): value is TGraphqlResponseError {
  return (
    isRecord(value) &&
    typeof value.message === "string" &&
    (value.extensions === undefined || isRecord(value.extensions))
  );
}

export async function graphqlRequest<TResult, TVariables>(
  request: TGraphqlRequest<TResult, TVariables>,
  endpoint = "/api/graphql",
): Promise<TResult> {
  const { credentials, headers } = graphqlCredentials(request.accessToken);
  headers.set("Content-Type", "application/json");

  let response: Response;
  try {
    response = await fetch(endpoint, {
      body: JSON.stringify({ query: request.query.toString(), variables: request.variables }),
      credentials,
      headers,
      method: "POST",
      redirect: "error",
      signal: request.signal,
    });
  } catch (cause) {
    if (request.signal?.aborted) throw cause;
    throw new GraphqlError("Unable to reach the GraphQL endpoint.", { cause, kind: "network" });
  }

  let result: unknown;
  try {
    result = await response.json();
  } catch (cause) {
    if (request.signal?.aborted) throw cause;
    throw new GraphqlError(`Invalid GraphQL response (${response.status}).`, {
      cause,
      kind: response.ok ? "protocol" : "http",
      status: response.status,
    });
  }

  const errors =
    isRecord(result) && Array.isArray(result.errors) && result.errors.every(isResponseError)
      ? result.errors
      : undefined;

  if (!response.ok) {
    throw new GraphqlError(errors?.[0]?.message ?? `GraphQL request failed (${response.status}).`, {
      errors,
      kind: "http",
      status: response.status,
    });
  }

  if (!isRecord(result) || (result.errors !== undefined && errors === undefined)) {
    throw new GraphqlError("Invalid GraphQL response.", {
      kind: "protocol",
      status: response.status,
    });
  }

  const firstError = errors?.[0];
  if (firstError) {
    throw new GraphqlError(firstError.message, {
      errors,
      kind: "graphql",
      status: response.status,
    });
  }

  if (result.data === undefined || result.data === null) {
    throw new GraphqlError("GraphQL response has no data.", {
      kind: "protocol",
      status: response.status,
    });
  }

  return result.data as TResult;
}
