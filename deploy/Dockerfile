# ==============================================================================
# Multi-stage Dockerfile for Ahmad Hanif Habib Annafi 3D Portfolio
# Targets:
#   - api : Express 5 backend service (port 5000)
#   - web : Nginx serving Vite client/dist + proxying /api/ to `api:5000`
# ==============================================================================

# ------------------------------------------------------------------------------
# Stage 1: Build Frontend Static Bundle (client/dist)
# ------------------------------------------------------------------------------
FROM node:24-alpine AS client-builder

WORKDIR /app/client

COPY client/package.json client/package-lock.json ./
RUN npm ci

ARG VITE_API_BASE_URL=
ENV VITE_API_BASE_URL=${VITE_API_BASE_URL}

COPY client/ ./
RUN npm run build

# ------------------------------------------------------------------------------
# Stage 2: Production Backend API Image
# ------------------------------------------------------------------------------
FROM node:24-alpine AS api

WORKDIR /app/server

COPY server/package.json server/package-lock.json ./
RUN npm ci --omit=dev

COPY server/src ./src
COPY server/storage/.gitkeep ./storage/.gitkeep

ENV NODE_ENV=production \
    PORT=5000 \
    STORAGE_DIR=./storage \
    CORS_ORIGIN=http://localhost:8080,http://127.0.0.1:8080

EXPOSE 5000

HEALTHCHECK --interval=30s --timeout=5s --start-period=10s --retries=3 \
  CMD node -e "fetch('http://127.0.0.1:' + (process.env.PORT || 5000) + '/api/health').then((r) => process.exit(r.ok ? 0 : 1)).catch(() => process.exit(1))"

CMD ["node", "src/index.js"]

# ------------------------------------------------------------------------------
# Stage 3: Production Nginx Frontend + /api Proxy Image
# ------------------------------------------------------------------------------
FROM nginx:1.27-alpine AS web

COPY --from=client-builder /app/client/dist /usr/share/nginx/html

RUN printf '%s\n' \
  'server {' \
  '    listen 80;' \
  '    listen [::]:80;' \
  '    server_name _;' \
  '    root /usr/share/nginx/html;' \
  '    index index.html;' \
  '    gzip on;' \
  '    gzip_vary on;' \
  '    gzip_min_length 1024;' \
  '    gzip_types text/plain text/css text/javascript application/javascript application/json application/xml image/svg+xml application/wasm;' \
  '    location /api/ {' \
  '        proxy_pass http://api:5000;' \
  '        proxy_http_version 1.1;' \
  '        proxy_set_header Host $host;' \
  '        proxy_set_header X-Real-IP $remote_addr;' \
  '        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;' \
  '        proxy_set_header X-Forwarded-Proto $scheme;' \
  '    }' \
  '    location /assets/ {' \
  '        expires 1y;' \
  '        add_header Cache-Control "public, immutable";' \
  '        try_files $uri =404;' \
  '    }' \
  '    location = /index.html {' \
  '        add_header Cache-Control "no-cache, no-store, must-revalidate";' \
  '    }' \
  '    location / {' \
  '        try_files $uri $uri/ /index.html;' \
  '    }' \
  '}' > /etc/nginx/conf.d/default.conf

EXPOSE 80

HEALTHCHECK --interval=30s --timeout=5s --start-period=5s --retries=3 \
  CMD wget -q -O /dev/null http://127.0.0.1/ || exit 1

CMD ["nginx", "-g", "daemon off;"]
