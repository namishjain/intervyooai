FROM node:22-slim

ENV NODE_ENV=production
ENV PORT=3000
ENV PUPPETEER_CACHE_DIR=/app/.cache/puppeteer

WORKDIR /app

COPY package*.json ./
RUN npm ci --omit=dev

COPY backend/package*.json ./backend/
RUN npm ci --omit=dev --prefix ./backend

COPY backend/ ./backend/

RUN mkdir -p /app/.cache/puppeteer && chown -R node:node /app

WORKDIR /app/backend

USER node

EXPOSE 3000

CMD ["node", "server.js"]