// Inicialização do Sentry SDK no SERVIDOR Node do Next (Server Components, Server Actions, rotas).
// Carregado pelo register() de src/instrumentation.ts.
import * as Sentry from "@sentry/nextjs";

// O servidor pode usar outra DSN (ex.: dentro do Docker, host.docker.internal em vez de localhost)
const dsn = process.env.SENTRY_DSN ?? process.env.NEXT_PUBLIC_SENTRY_DSN;

Sentry.init({
  dsn,
  enabled: Boolean(dsn),
  environment: process.env.SENTRY_ENVIRONMENT ?? process.env.NODE_ENV,
  release: process.env.NEXT_PUBLIC_SENTRY_RELEASE,
  tracesSampleRate: 1.0,
  // Anexa os valores das variáveis locais de cada frame do stack trace (detalhe extra no GlitchTip)
  includeLocalVariables: true,
  initialScope: {
    tags: { app: "ppw_client", runtime: "nodejs" },
  },
  debug: process.env.SENTRY_DEBUG === "true",
});
