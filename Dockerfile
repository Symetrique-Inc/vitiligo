# OneVitiligo Next.js app (pages + API routes), for the VPS Docker setup in deploy/.
# Secrets are never baked in: they come from the environment when the container starts.

# Stage 1: install dependencies
FROM node:22-alpine AS deps
RUN apk add --no-cache libc6-compat openssl
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci

# Stage 2: build
FROM node:22-alpine AS builder
RUN apk add --no-cache libc6-compat openssl
WORKDIR /app
COPY --from=deps /app/node_modules ./node_modules
COPY . .

ENV NEXT_TELEMETRY_DISABLED=1
ENV NODE_ENV=production
# Standalone output: .next/standalone holds server.js and only the node_modules files the
# server actually uses (see next.config.ts). Hostinger never sets this, so it is unaffected.
ENV NEXT_OUTPUT=standalone
# NEXT_PUBLIC_* values are compiled into the pages, so they are needed at build time.
ARG NEXT_PUBLIC_GTM_ID=""
ENV NEXT_PUBLIC_GTM_ID=$NEXT_PUBLIC_GTM_ID
ARG NEXT_PUBLIC_SITE_URL=""
ENV NEXT_PUBLIC_SITE_URL=$NEXT_PUBLIC_SITE_URL

RUN node scripts/apply-site-url.mjs
RUN npx prisma generate
RUN npx next build --webpack

# Stage 3: run
FROM node:22-alpine AS runner
RUN apk add --no-cache libc6-compat openssl
WORKDIR /app

ENV NODE_ENV=production
ENV NEXT_TELEMETRY_DISABLED=1
# Fallback only: on the VPS the port comes from .env (APP_PORT).
ENV PORT=3000
ENV HOSTNAME=0.0.0.0

RUN addgroup --system --gid 1001 nodejs && adduser --system --uid 1001 nextjs

# Only what the server needs: the standalone server (with its traced node_modules, including
# the Prisma client and engine), the static assets and public/. No full node_modules, no
# source code, no build tools. next.config.ts is compiled into server.js at build time.
COPY --from=builder --chown=nextjs:nodejs /app/.next/standalone ./
COPY --from=builder --chown=nextjs:nodejs /app/.next/static ./.next/static
COPY --from=builder --chown=nextjs:nodejs /app/public ./public

USER nextjs

HEALTHCHECK --interval=30s --timeout=5s --start-period=40s --retries=3 \
  CMD wget -qO- http://127.0.0.1:$PORT/robots.txt >/dev/null || exit 1

CMD ["node", "server.js"]
