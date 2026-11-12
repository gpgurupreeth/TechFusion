# syntax=docker/dockerfile:1.7
# ─── Frontend Dockerfile ───────────────────────────────────────────
# Stage 1 (builder): install deps + vite build  → produces dist/
# Stage 2 (runner):  nginx serves dist/ + proxies /api to backend
# node_modules never appear in the final image.
# ───────────────────────────────────────────────────────────────────

# ── Stage 1: build ──────────────────────────────────────────────────
FROM node:20-alpine AS builder

WORKDIR /app

# Layer 1 — dependency install (only invalidated when lockfile changes)
COPY package.json package-lock.json ./
RUN --mount=type=cache,target=/root/.npm \
    npm ci --prefer-offline --no-audit --no-fund

# Layer 2 — source code (invalidated only when src changes, not lockfile)
COPY index.html tsconfig.json tsconfig.node.json vite.config.ts postcss.config.js tailwind.config.ts ./
COPY src/ ./src/

RUN npm run build

# ── Stage 2: serve ──────────────────────────────────────────────────
FROM nginx:1.27-alpine AS runner

RUN rm /etc/nginx/conf.d/default.conf
COPY nginx.conf /etc/nginx/conf.d/app.conf
COPY --from=builder /app/dist /usr/share/nginx/html

EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
