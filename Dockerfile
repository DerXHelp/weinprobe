FROM node:22-alpine

WORKDIR /app

COPY package.json server.js ./
COPY lib ./lib
COPY data ./data
COPY public ./public
COPY test ./test

# Tests laufen beim Bauen. Schlägt einer fehl, scheitert der Build.
RUN node --test && rm -rf test

# Zustand (Gäste, Bewertungen) liegt in /data, gehört dem Benutzer node.
RUN mkdir -p /data && chown node:node /data

# Version aus Jenkins (git describe); api/health meldet sie als "build".
ARG APP_VERSION=dev

ENV NODE_ENV=production \
    PORT=26185 \
    DATA_DIR=/data \
    APP_VERSION=$APP_VERSION

EXPOSE 26185
VOLUME ["/data"]
USER node

HEALTHCHECK --interval=30s --timeout=3s --start-period=5s \
  CMD wget -qO- "http://127.0.0.1:${PORT}/api/health" >/dev/null || exit 1

CMD ["node", "server.js"]
