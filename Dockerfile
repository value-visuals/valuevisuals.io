# syntax=docker/dockerfile:1.7

FROM node:22.23.4-alpine AS base

RUN apk add --no-cache libc6-compat

WORKDIR /app

ENV NEXT_TELEMETRY_DISABLED=1

# Install build dependencies
FROM base AS deps-dev
ENV NODE_ENV=development

COPY package.json package-lock.json ./
RUN --mount=type=cache,target=/root/.npm npm ci

# Build application
FROM base AS builder
ENV NODE_ENV=production

ARG NEXT_PUBLIC_CLOUDFLARE_TURNSTILE_SITE_KEY
ENV NEXT_PUBLIC_CLOUDFLARE_TURNSTILE_SITE_KEY=$NEXT_PUBLIC_CLOUDFLARE_TURNSTILE_SITE_KEY

COPY --from=deps-dev /app/node_modules ./node_modules
COPY . .

RUN --mount=type=cache,target=/root/.npm npm run build

# Install production dependencies
FROM base AS prod-deps
ENV NODE_ENV=production

COPY package.json package-lock.json ./
RUN --mount=type=cache,target=/root/.npm npm ci --omit=dev

# Production runtime
FROM base AS runner
ENV NODE_ENV=production
ENV PORT=3010

COPY --from=prod-deps --chown=node:node /app/node_modules ./node_modules
COPY --from=builder --chown=node:node /app/.next ./.next
COPY --from=builder --chown=node:node /app/public ./public
COPY --from=builder --chown=node:node /app/package.json ./package.json

RUN chown node:node /app

USER node

EXPOSE 3010

CMD ["npm", "run", "start", "--", "-p", "3010"]