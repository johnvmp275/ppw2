import type { NextConfig } from "next";
import { withSentryConfig } from "@sentry/nextjs/config";

// Onde a API Nest está. Fora do Docker é localhost:8000; no container do front,
// o docker-compose.yml passa http://host.docker.internal:8000 (o computador hospedeiro).
const API_URL = process.env.API_URL ?? "http://localhost:8000";

const nextConfig: NextConfig = {
  // Proxy para a API Nest: o navegador chama /api/... no próprio localhost:3000
  // e o Next repassa para a API. Como é a mesma origem, não passa por CORS.
  async rewrites() {
    return [
      {
        source: "/api/:path*",
        destination: `${API_URL}/:path*`,
      },
    ];
  },
};

// withSentryConfig liga a instrumentação do SDK no build. O envio de source maps para o
// GlitchTip (stack trace legível em produção) só acontece se SENTRY_AUTH_TOKEN existir.
export default withSentryConfig(nextConfig, {
  sentryUrl: process.env.SENTRY_URL ?? "http://localhost:8090",
  org: process.env.SENTRY_ORG,
  project: process.env.SENTRY_PROJECT,
  authToken: process.env.SENTRY_AUTH_TOKEN,
  sourcemaps: { disable: !process.env.SENTRY_AUTH_TOKEN },
  // Não manda estatísticas de uso do plugin para a Sentry (empresa)
  telemetry: false,
  // Mostra o log do upload só quando ele acontece
  silent: !process.env.SENTRY_AUTH_TOKEN,
});
