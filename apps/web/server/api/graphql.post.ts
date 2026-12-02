import { proxyGraphqlRequest } from "@panteon/web/server/lib/graphql-proxy";
import { defineHandler } from "nitro/h3";

export default defineHandler((event) => proxyGraphqlRequest(event.req));
