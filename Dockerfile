### Stage: 1 ###
ARG ANGULAR_ENV=prod
# Pinned to Debian 12 (bookworm): the Node 25+ default images are based on Debian 13,
# which Virtuozzo doesn't support as an OS for custom containers. Builder and runtime
# use the same Debian release.
FROM node:26-bookworm AS builder

# Node 25+ no longer bundles corepack. Corepack provides the exact pnpm version
# from the "packageManager" field in package.json (hash-verified).
ENV COREPACK_ENABLE_DOWNLOAD_PROMPT=0
RUN npm install -g corepack@latest && corepack enable

# https://benkyriakou.com/posts/docker-args-empty
ARG ANGULAR_ENV
RUN echo "Building Angular configuration: $ANGULAR_ENV"

WORKDIR /app
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
RUN pnpm install --frozen-lockfile

COPY . .

RUN pnpm run build:ssr:$ANGULAR_ENV

### Stage: 2 ###
# The server bundle needs no node_modules, so the slim image is enough.
FROM node:26-bookworm-slim
ENV NODE_ENV=production
WORKDIR /app
COPY --from=builder /app/package.json /app
COPY --from=builder /app/dist /app/dist

# Run as the unprivileged user of the official Node image
USER node

# server.mjs listens on $PORT, default 4000
EXPOSE 4000

CMD ["node", "/app/dist/chalender-frontend/server/server.mjs"]
