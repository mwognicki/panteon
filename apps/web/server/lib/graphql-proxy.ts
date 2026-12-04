import { graphqlCredentials } from "@panteon/web/lib/graphql-credentials";
import { gatewayGraphqlEndpoint } from "@panteon/web/server/lib/gateway-endpoint";
import { HTTPError } from "nitro/h3";

export async function proxyGraphqlRequest(
  request: Request,
  accessToken?: string,
): Promise<Response> {
  const endpoint = gatewayGraphqlEndpoint();

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    throw new HTTPError({ status: 400, message: "Invalid GraphQL request." });
  }

  if (
    typeof body !== "object" ||
    body === null ||
    !("query" in body) ||
    typeof body.query !== "string" ||
    !body.query.trim()
  ) {
    throw new HTTPError({ status: 400, message: "Missing GraphQL query." });
  }

  const { headers } = graphqlCredentials(accessToken);
  headers.set("Accept", "application/graphql-response+json, application/json");
  headers.set("Content-Type", "application/json");
  const authorization = request.headers.get("authorization");
  if (!accessToken && authorization) headers.set("Authorization", authorization);

  let response: Response;
  try {
    response = await fetch(endpoint, {
      body: JSON.stringify(body),
      headers,
      method: "POST",
      redirect: "error",
      signal: request.signal,
    });
  } catch (error) {
    if (request.signal.aborted) throw error;
    throw new HTTPError({ status: 502, message: "Gateway is unavailable." });
  }

  return new Response(response.body, {
    headers: {
      "Cache-Control": "no-store",
      "Content-Type": response.headers.get("content-type") ?? "application/json",
    },
    status: response.status,
    statusText: response.statusText,
  });
}
