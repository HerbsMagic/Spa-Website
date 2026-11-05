# Aura Plus web + worker image (same image, different command).
# NOT yet verified: Docker was not available on the build machine.
FROM node:24.22.2-alpine AS base
RUN corepack enable && corepack prepare pnpm@10.15.0 --activate
WORKDIR /app

FROM base AS deps
COPY package.json pnpm-lock.yaml .npmrc ./
RUN pnpm install --frozen-lockfile

FROM base AS build
COPY --from=deps /app/node_modules ./node_modules
COPY . .
ENV NEXT_TELEMETRY_DISABLED=1
# Build-time placeholders only; real values come from the runtime environment.
RUN APP_ENV=staging DATABASE_URL=postgres://build:build@localhost:5432/build \
    PAYLOAD_SECRET=build-time-placeholder-secret-0000000000000000 pnpm build

FROM base AS runner
ENV NODE_ENV=production NEXT_TELEMETRY_DISABLED=1
RUN addgroup -S aura && adduser -S aura -G aura
COPY --from=build --chown=aura:aura /app ./
RUN mkdir -p /data/private /app/media && chown -R aura:aura /data /app/media
USER aura
EXPOSE 3000
CMD ["pnpm", "start"]
