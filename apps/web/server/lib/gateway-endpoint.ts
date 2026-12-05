import "dotenv/config";

import { HTTPError } from "nitro/h3";

export function gatewayGraphqlEndpoint(): string {
  const endpoint = process.env.GATEWAY_GRAPHQL_URL;
  if (
    !endpoint ||
    !URL.canParse(endpoint) ||
    !["http:", "https:"].includes(new URL(endpoint).protocol)
  ) {
    throw new HTTPError({ status: 500, message: "Gateway is not configured." });
  }
  return endpoint;
}
