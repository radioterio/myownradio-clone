# syntax=docker/dockerfile:1

# Production image for the Next.js 15 (App Router) UI.
# Multi-stage: pnpm install -> next build (standalone) -> minimal runtime.

# ---- base: node + pnpm (via corepack) ----
FROM node:22-alpine AS base
# Next.js/SWC needs libc6-compat on Alpine.
RUN apk add --no-cache libc6-compat
# pnpm version is pinned by package.json "packageManager"; don't prompt on download.
ENV COREPACK_ENABLE_DOWNLOAD_PROMPT=0
RUN corepack enable
WORKDIR /app

# ---- deps: install dependencies from a frozen lockfile ----
FROM base AS deps
COPY package.json pnpm-lock.yaml ./
RUN pnpm install --frozen-lockfile

# ---- builder: compile the app into a standalone server bundle ----
FROM base AS builder
ENV NEXT_TELEMETRY_DISABLED=1
COPY --from=deps /app/node_modules ./node_modules
COPY . .
# The whole app is force-dynamic, so the build makes no upstream calls and needs
# no runtime secrets. LEGACY_BASE_URL is read at runtime (see env.ts default).
RUN pnpm build

# ---- runner: minimal production runtime ----
FROM node:22-alpine AS runner
RUN apk add --no-cache libc6-compat
WORKDIR /app

ENV NODE_ENV=production
ENV NEXT_TELEMETRY_DISABLED=1
ENV PORT=3000
ENV HOSTNAME=0.0.0.0
# Upstream legacy backend (API + assets + audio streamer). Override per env:
#   docker run -e LEGACY_BASE_URL=https://your-backend ...
ENV LEGACY_BASE_URL=https://radioter.io

RUN addgroup --system --gid 1001 nodejs \
 && adduser --system --uid 1001 nextjs

# Standalone output ships server.js + only the node_modules it needs.
# `public/` and `.next/static/` are not included in it and must be copied too.
COPY --from=builder /app/public ./public
COPY --from=builder --chown=nextjs:nodejs /app/.next/standalone ./
COPY --from=builder --chown=nextjs:nodejs /app/.next/static ./.next/static

USER nextjs
EXPOSE 3000
CMD ["node", "server.js"]
