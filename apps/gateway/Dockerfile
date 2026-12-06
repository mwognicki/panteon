ARG INCLUDE_SIGNAL=true

FROM ghcr.io/asamk/signal-cli:0.14.10-native@sha256:5a9a2a10db8ef3351bb713804e82f6ca7eb0a82340148839c2681720bc825d61 AS signal-cli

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

FROM node:26.13.1-bookworm-slim AS runtime-base
ENV NODE_ENV=production
ENV PORT=3000

FROM runtime-base AS signal-false

FROM runtime-base AS cron-download
RUN apt-get update \
    && apt-get install --yes --no-install-recommends ca-certificates curl \
    && rm -rf /var/lib/apt/lists/*
RUN curl --fail --location --retry 3 --connect-timeout 15 --max-time 180 \
    https://github.com/aptible/supercronic/releases/download/v0.2.52/supercronic-linux-amd64 \
    --output /supercronic \
    && echo 'e618162b8c48b42027460defcfebf68349011c99c65e263a9965623a035be48f  /supercronic' | sha256sum --check
RUN curl --fail --location --retry 3 --connect-timeout 15 --max-time 30 \
    https://raw.githubusercontent.com/aptible/supercronic/v0.2.52/LICENSE.md \
    --output /supercronic.LICENSE \
    && echo 'f61b5a0800deae2cca667eaf6429e92613db156226eaa7cdb139dbc803001ae3  /supercronic.LICENSE' | sha256sum --check

FROM runtime-base AS signal-true
RUN apt-get update \
    && apt-get install --yes --no-install-recommends ca-certificates zlib1g jq tini util-linux procps \
    && rm -rf /var/lib/apt/lists/*
COPY --from=cron-download --chmod=755 /supercronic /usr/local/bin/supercronic
COPY --from=signal-cli --chmod=755 /usr/bin/signal-cli /usr/local/bin/signal-cli
RUN install -d -m 755 /usr/local/share/doc/signal-cli /usr/local/share/doc/supercronic
COPY --from=signal-cli --chmod=644 /usr/share/common-licenses/GPL-3 /usr/local/share/doc/signal-cli/LICENSE
COPY --from=cron-download --chmod=644 /supercronic.LICENSE /usr/local/share/doc/supercronic/LICENSE
COPY --chmod=755 apps/gateway/scripts/gateway-entrypoint.sh apps/gateway/scripts/signal-run.sh apps/gateway/scripts/signal-maintain.sh /usr/local/lib/panteon/
COPY --chmod=644 apps/gateway/scripts/signal.crontab /usr/local/lib/panteon/signal.crontab
ENTRYPOINT ["/usr/bin/tini", "--", "/usr/local/lib/panteon/gateway-entrypoint.sh"]

FROM signal-${INCLUDE_SIGNAL} AS runtime
ENV SIGNAL_CLI_PATH=/usr/local/bin/signal-cli
ENV SIGNAL_DATA_DIR=/var/lib/signal-cli
RUN install -d -m 700 -o node -g node "$SIGNAL_DATA_DIR"
WORKDIR /app
COPY --from=build --chown=node:node /runtime/package.json ./
COPY --from=build --chown=node:node /runtime/node_modules ./node_modules
COPY --from=build --chown=node:node /workspace/apps/gateway/dist ./dist
COPY --from=build --chown=node:node /workspace/apps/gateway/compiled-migrations ./migrations
COPY --chown=node:node --chmod=755 apps/gateway/scripts/reset-password.sh ./reset-password.sh
USER node
EXPOSE 3000
CMD ["node", "dist/main.js"]
