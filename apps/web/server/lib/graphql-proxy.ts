import "dotenv/config";

import { HTTPError } from "nitro/h3";

export async function proxyGraphqlRequest(request: Request): Promise<Response> {
  const endpoint = process.env.GATEWAY_GRAPHQL_URL;
  if (
    !endpoint ||
    !URL.canParse(endpoint) ||
    !["http:", "https:"].includes(new URL(endpoint).protocol)
  ) {
    throw new HTTPError({ status: 500, message: "Gateway is not configured." });
  }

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

  const headers = new Headers({
    Accept: "application/graphql-response+json, application/json",
    "Content-Type": "application/json",
  });
  const authorization = request.headers.get("authorization");
  if (authorization) headers.set("Authorization", authorization);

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
