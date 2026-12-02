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
    pnpm turbo run build --filter=@panteon/web

FROM node:26.13.1-bookworm-slim AS runtime
ENV NODE_ENV=production
ENV HOST=0.0.0.0
ENV PORT=3000
WORKDIR /app
COPY --from=build --chown=node:node /workspace/apps/web/.output ./.output
USER node
EXPOSE 3000
CMD ["node", ".output/server/index.mjs"]
