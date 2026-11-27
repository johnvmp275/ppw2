// Inicialização do Sentry SDK no runtime Edge (middleware / rotas com runtime = "edge").
// O projeto ainda não usa Edge, mas o arquivo fica pronto para quando usar.
import * as Sentry from "@sentry/nextjs";

const dsn = process.env.SENTRY_DSN ?? process.env.NEXT_PUBLIC_SENTRY_DSN;

Sentry.init({
  dsn,
  enabled: Boolean(dsn),
  environment: process.env.SENTRY_ENVIRONMENT ?? process.env.NODE_ENV,
  release: process.env.NEXT_PUBLIC_SENTRY_RELEASE,
  tracesSampleRate: 1.0,
  initialScope: {
    tags: { app: "ppw_client", runtime: "edge" },
  },
});
