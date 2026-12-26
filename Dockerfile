# ESTOKI WMS - Production Dockerfile
# Multi-stage build for optimized production image

# Stage 1: Dependencies (dev completo: vite/typescript vivem em devDependencies)
FROM node:22-alpine AS deps
WORKDIR /app

COPY package.json package-lock.json .npmrc ./
RUN npm ci

# Stage 2: Builder
FROM node:22-alpine AS builder
WORKDIR /app

COPY --from=deps /app/node_modules ./node_modules
COPY . .

# Vêm por --build-arg. `.dockerignore` exclui o .env, então sem eles o guard do
# vite.config.ts derruba o build — que era o motivo de `docker build .` falhar.
ARG VITE_SUPABASE_URL
ARG VITE_SUPABASE_ANON_KEY
ARG VITE_APP_ENV=production

ENV VITE_SUPABASE_URL=$VITE_SUPABASE_URL
ENV VITE_SUPABASE_ANON_KEY=$VITE_SUPABASE_ANON_KEY
ENV VITE_APP_ENV=$VITE_APP_ENV

RUN test -n "$VITE_SUPABASE_URL" && test -n "$VITE_SUPABASE_ANON_KEY" || { \
      echo "ERRO: passe --build-arg VITE_SUPABASE_URL=... --build-arg VITE_SUPABASE_ANON_KEY=..." >&2; \
      echo "      (o .dockerignore exclui o .env, então o build não tem de onde ler)" >&2; \
      exit 1; \
    }
RUN npm run build

# Stage 3: Production
FROM nginx:1.27-alpine AS production

RUN apk add --no-cache curl tzdata
ENV TZ=America/Sao_Paulo

COPY nginx.conf /etc/nginx/nginx.conf
COPY --from=builder /app/dist /usr/share/nginx/html

RUN addgroup -g 1001 -S appgroup && \
    adduser -u 1001 -S appuser -G appgroup && \
    chown -R appuser:appgroup /usr/share/nginx/html && \
    chown -R appuser:appgroup /var/cache/nginx && \
    chown -R appuser:appgroup /var/log/nginx && \
    touch /var/run/nginx.pid && \
    chown -R appuser:appgroup /var/run/nginx.pid

HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \
    CMD curl -f http://localhost/health || exit 1

EXPOSE 80

LABEL maintainer="ESTOKI <contato@estoki.com.br>"
LABEL version="1.0"
LABEL description="ESTOKI WMS - Sistema de Gestao de Estoque"

USER appuser

CMD ["nginx", "-g", "daemon off;"]
