import { resolveSession } from "@panteon/web/server/lib/authentication";
import { proxyGraphqlRequest } from "@panteon/web/server/lib/graphql-proxy";
import { defineHandler } from "nitro/h3";

export default defineHandler(async (event) => {
  const session = await resolveSession(event);
  return proxyGraphqlRequest(event.req, session?.tokens.accessToken);
});
