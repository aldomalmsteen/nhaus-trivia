# ==========================================
# Etapa 1: Build de la aplicación (Vite + React)
# ==========================================
FROM node:22-slim AS builder

WORKDIR /app

# Instalar dependencias incluyendo binarios nativos de Linux (Rollup / Tailwind v4)
COPY package.json package-lock.json ./
RUN npm install --include=optional

# Copiar código fuente
COPY . .

# Variables en tiempo de compilación (si se pasan como Build Args en Dokploy)
ARG VITE_SUPABASE_URL
ARG VITE_SUPABASE_ANON_KEY
ENV VITE_SUPABASE_URL=$VITE_SUPABASE_URL
ENV VITE_SUPABASE_ANON_KEY=$VITE_SUPABASE_ANON_KEY

# Compilar para producción
RUN npm run build

# ==========================================
# Etapa 2: Servidor de producción con Nginx
# ==========================================
FROM nginx:1.27-alpine AS runner

# Copiar configuración de Nginx con soporte para React Router (SPA)
COPY nginx.conf /etc/nginx/conf.d/default.conf

# Copiar el build estático generado por Vite
COPY --from=builder /app/dist /usr/share/nginx/html

# Script de inicio para inyectar variables de entorno en tiempo de ejecución (Dokploy Environment tab)
RUN printf '#!/bin/sh\nset -e\ncat <<EOF > /usr/share/nginx/html/env-config.js\nwindow.__ENV__ = {\n  VITE_SUPABASE_URL: "${VITE_SUPABASE_URL:-}",\n  VITE_SUPABASE_ANON_KEY: "${VITE_SUPABASE_ANON_KEY:-}"\n};\nEOF\n' > /docker-entrypoint.d/40-env-config.sh && \
    chmod +x /docker-entrypoint.d/40-env-config.sh

EXPOSE 80

CMD ["nginx", "-g", "daemon off;"]
