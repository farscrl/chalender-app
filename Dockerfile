### Stage: 1 ###
ARG ANGULAR_ENV=prod
FROM node:26 AS builder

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
FROM node:26
WORKDIR /app
COPY --from=builder /app/package.json /app
COPY --from=builder /app/dist /app/dist

EXPOSE 8080

CMD ["node", "/app/dist/chalender-frontend/server/server.mjs"]
