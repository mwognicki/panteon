FROM node:26.13.1-bookworm-slim AS build
RUN npm install --global pnpm@12.19.0
WORKDIR /workspace
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
RUN pnpm fetch
COPY . .
RUN pnpm install --offline --frozen-lockfile
ARG PANTEON_BUILD_NUMBER
ARG PANTEON_SOURCE_SHA
RUN PANTEON_BUILD_NUMBER=$PANTEON_BUILD_NUMBER \
    PANTEON_SOURCE_SHA=$PANTEON_SOURCE_SHA \
    pnpm turbo run build --filter=@panteon/gateway
RUN pnpm --filter @panteon/gateway exec tsc --project tsconfig.migrations.json
RUN pnpm --filter @panteon/gateway deploy --prod /runtime

FROM node:26.13.1-bookworm-slim AS runtime
ENV NODE_ENV=production
ENV PORT=3000
WORKDIR /app
COPY --from=build --chown=node:node /runtime/package.json ./
COPY --from=build --chown=node:node /runtime/node_modules ./node_modules
COPY --from=build --chown=node:node /workspace/apps/gateway/dist ./dist
COPY --from=build --chown=node:node /workspace/apps/gateway/compiled-migrations ./migrations
COPY --chown=node:node --chmod=755 apps/gateway/scripts/reset-password.sh ./reset-password.sh
USER node
EXPOSE 3000
CMD ["node", "dist/main.js"]
