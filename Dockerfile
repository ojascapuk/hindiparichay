# syntax=docker/dockerfile:1

FROM node:22-bookworm-slim AS local-test
WORKDIR /app

RUN apt-get update && apt-get install -y --no-install-recommends \
    python3 \
    python3-jsonschema \
    poppler-utils \
    sqlite3 \
  && rm -rf /var/lib/apt/lists/*

COPY --chown=node:node package.json package-lock.json .vercelignore ./
RUN npm ci

COPY --chown=node:node index.html vite.config.ts tsconfig.json tsconfig.test.json ./
COPY --chown=node:node content ./content
COPY --chown=node:node curriculum-work ./curriculum-work
COPY --chown=node:node scripts ./scripts
COPY --chown=node:node src ./src
COPY --chown=node:node tests ./tests

RUN mkdir -p /app/.curriculum-cache /app/.test-build /app/dist && chown node:node /app && chown -R node:node /app/.curriculum-cache /app/.test-build /app/dist
USER node

CMD ["sh", "-c", "npm run content:catalog && npm test"]


FROM node:22-alpine AS vercel-check
WORKDIR /app

COPY --chown=node:node package.json package-lock.json ./
RUN npm ci

COPY --chown=node:node index.html vite.config.ts tsconfig.json ./
COPY --chown=node:node scripts/verify_projections_node.mjs ./scripts/verify_projections_node.mjs
COPY --chown=node:node src ./src
COPY --chown=node:node tests/projections.test.mjs ./tests/projections.test.mjs

RUN mkdir -p /app/dist && chown node:node /app && chown -R node:node /app/dist
USER node

CMD ["sh", "-c", "npm run build:vercel && node --test tests/projections.test.mjs"]


FROM node:22-alpine AS builder
WORKDIR /app

COPY package.json package-lock.json ./
RUN npm ci

COPY index.html vite.config.ts tsconfig.json ./
COPY scripts/verify_projections_node.mjs ./scripts/verify_projections_node.mjs
COPY src ./src

RUN npm run build:vercel


FROM nginxinc/nginx-unprivileged:1.27-alpine AS preview

COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=builder /app/dist /usr/share/nginx/html

EXPOSE 8080

HEALTHCHECK --interval=10s --timeout=3s --start-period=5s --retries=3 \
  CMD wget -qO- http://127.0.0.1:8080/health >/dev/null || exit 1
