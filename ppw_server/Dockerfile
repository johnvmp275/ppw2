# API NestJS: compila o TypeScript num estágio e roda só o JavaScript no outro.
FROM node:22-alpine AS build
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build

FROM node:22-alpine
WORKDIR /app
ENV NODE_ENV=production
COPY package*.json ./
RUN npm ci --omit=dev
COPY --from=build /app/dist ./dist
# Migrações e seed são lidos de ./database na subida da API
COPY database ./database
EXPOSE 8000
CMD ["node", "dist/main"]
