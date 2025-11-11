# Dockerfile para rodar Baileys em Node puro (sem polyfills)
FROM node:20-alpine

WORKDIR /app
COPY package*.json ./
RUN npm ci

COPY tsconfig.json ./
COPY src ./src
COPY .env ./.env

RUN npm run build

EXPOSE 3001
CMD ["node", "dist/index.js"]

