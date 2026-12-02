import { defineHandler } from "nitro/h3";

import { proxyGraphqlRequest } from "../lib/graphql-proxy";

export default defineHandler((event) => proxyGraphqlRequest(event.req));
