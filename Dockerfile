FROM node:22-alpine AS base

# Install dependencies only when needed
FROM base AS deps
RUN apk add --no-cache libc6-compat
WORKDIR /app

COPY package.json package-lock.json* ./
RUN npm ci

# Rebuild the source code only when needed
FROM base AS builder
WORKDIR /app
COPY --from=deps /app/node_modules ./node_modules
COPY . .

# Next.js collects completely anonymous telemetry data about general usage.
# Learn more here: https://nextjs.org/telemetry
# Uncomment the following line in case you want to disable telemetry during the build.
# ENV NEXT_TELEMETRY_DISABLED 1

# Build-time env (from docker compose --env-file .env.local build args)
ARG TWENTY_API_URL
ARG TWENTY_API_KEY
ARG NEXTAUTH_SECRET
ARG TWENTY_METADATA_URL
ARG TWENTY_AUTH_ORIGIN
ARG NEXTAUTH_URL
ARG NEXT_PUBLIC_APP_URL
ARG NEXT_PUBLIC_APP_NAME
ARG NEXT_PUBLIC_APP_SHORT_NAME
ARG NEXT_PUBLIC_COMPANY_WEBSITE
ARG NEXT_PUBLIC_COMPANY_LABEL
ARG NEXT_PUBLIC_LOGIN_EMAIL_PLACEHOLDER
ARG NEXT_PUBLIC_HQ_LABEL
ARG NEXT_PUBLIC_HQ_ADDRESS
ARG NEXT_PUBLIC_HQ_LAT
ARG NEXT_PUBLIC_HQ_LNG
ARG NEXT_PUBLIC_MAP_HQ_TITLE
ARG NEXT_PUBLIC_GOOGLE_MAPS_API_KEY
ARG NEXT_PUBLIC_MEASUREMENT_SHEET_EXPORT_BYLINE
ARG NEXT_PUBLIC_QUOTING_URL
ARG NEXT_DEPLOYMENT_ID
ARG NEXT_SERVER_ACTIONS_ENCRYPTION_KEY
ARG CSP_ENFORCE=false
ENV TWENTY_API_URL=$TWENTY_API_URL
ENV TWENTY_API_KEY=$TWENTY_API_KEY
ENV NEXTAUTH_SECRET=$NEXTAUTH_SECRET
ENV TWENTY_METADATA_URL=$TWENTY_METADATA_URL
ENV TWENTY_AUTH_ORIGIN=$TWENTY_AUTH_ORIGIN
ENV NEXTAUTH_URL=$NEXTAUTH_URL
ENV NEXT_PUBLIC_APP_URL=$NEXT_PUBLIC_APP_URL
ENV NEXT_PUBLIC_APP_NAME=$NEXT_PUBLIC_APP_NAME
ENV NEXT_PUBLIC_APP_SHORT_NAME=$NEXT_PUBLIC_APP_SHORT_NAME
ENV NEXT_PUBLIC_COMPANY_WEBSITE=$NEXT_PUBLIC_COMPANY_WEBSITE
ENV NEXT_PUBLIC_COMPANY_LABEL=$NEXT_PUBLIC_COMPANY_LABEL
ENV NEXT_PUBLIC_LOGIN_EMAIL_PLACEHOLDER=$NEXT_PUBLIC_LOGIN_EMAIL_PLACEHOLDER
ENV NEXT_PUBLIC_HQ_LABEL=$NEXT_PUBLIC_HQ_LABEL
ENV NEXT_PUBLIC_HQ_ADDRESS=$NEXT_PUBLIC_HQ_ADDRESS
ENV NEXT_PUBLIC_HQ_LAT=$NEXT_PUBLIC_HQ_LAT
ENV NEXT_PUBLIC_HQ_LNG=$NEXT_PUBLIC_HQ_LNG
ENV NEXT_PUBLIC_MAP_HQ_TITLE=$NEXT_PUBLIC_MAP_HQ_TITLE
ENV NEXT_PUBLIC_GOOGLE_MAPS_API_KEY=$NEXT_PUBLIC_GOOGLE_MAPS_API_KEY
ENV NEXT_PUBLIC_MEASUREMENT_SHEET_EXPORT_BYLINE=$NEXT_PUBLIC_MEASUREMENT_SHEET_EXPORT_BYLINE
ENV NEXT_PUBLIC_QUOTING_URL=$NEXT_PUBLIC_QUOTING_URL
ENV NEXT_DEPLOYMENT_ID=$NEXT_DEPLOYMENT_ID
ENV NEXT_SERVER_ACTIONS_ENCRYPTION_KEY=$NEXT_SERVER_ACTIONS_ENCRYPTION_KEY
ENV CSP_ENFORCE=$CSP_ENFORCE

RUN npm run build

# Production image, copy all the files and run next
FROM base AS runner
WORKDIR /app

# Retry apk on transient DNS failures (common on VPS Docker builds)
RUN for i in 1 2 3 4 5; do \
  apk add --no-cache ffmpeg && exit 0; \
  echo "apk retry $i..."; sleep 5; \
  done; exit 1

ENV NODE_ENV production
ENV NEXT_TELEMETRY_DISABLED 1
# Uncomment the following line in case you want to disable telemetry during runtime.
# ENV NEXT_TELEMETRY_DISABLED 1

RUN addgroup --system --gid 1001 nodejs
RUN adduser --system --uid 1001 nextjs

COPY --from=builder /app/public ./public

# Automatically leverage output traces to reduce image size
# https://nextjs.org/docs/advanced-features/output-file-tracing
COPY --from=builder --chown=nextjs:nodejs /app/.next/standalone ./
COPY --from=builder --chown=nextjs:nodejs /app/.next/static ./.next/static
COPY --from=builder --chown=nextjs:nodejs /app/src/lib/measurements/db/migrations ./src/lib/measurements/db/migrations

RUN mkdir -p /app/data && chown -R nextjs:nodejs /app/data

USER nextjs

EXPOSE 3000

ENV PORT 3000
# set hostname to localhost
ENV HOSTNAME "0.0.0.0"

HEALTHCHECK --interval=30s --timeout=5s --start-period=60s --retries=3 \
  CMD node -e "fetch('http://127.0.0.1:3000/api/health?probe=ready').then((r)=>process.exit(r.ok?0:1)).catch(()=>process.exit(1))"

CMD ["node", "server.js"]
