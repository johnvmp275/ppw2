# Front Next.js em modo produção (next build + next start).
FROM node:22-alpine AS build
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
# Os rewrites do Next (/api/* -> API) são fixados no build, por isso a URL da API entra aqui
ARG API_URL=http://host.docker.internal:8000
ENV API_URL=$API_URL
RUN npm run build

FROM node:22-alpine
WORKDIR /app
ENV NODE_ENV=production
COPY package*.json ./
RUN npm ci --omit=dev
COPY --from=build /app/.next ./.next
COPY --from=build /app/next.config.ts ./
EXPOSE 3000
CMD ["npm", "start"]
