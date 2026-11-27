// Inicialização do Sentry SDK no NAVEGADOR (Next carrega este arquivo antes do app ficar interativo).
// Os eventos vão para o GlitchTip local, que fala a mesma API do Sentry.
import * as Sentry from "@sentry/nextjs";

const dsn = process.env.NEXT_PUBLIC_SENTRY_DSN;

Sentry.init({
  dsn,
  // Sem DSN no .env.local o SDK fica desligado (o app continua funcionando normalmente)
  enabled: Boolean(dsn),
  // development no `npm run dev`, production no `npm run build && npm start`
  environment: process.env.NEXT_PUBLIC_SENTRY_ENVIRONMENT ?? process.env.NODE_ENV,
  release: process.env.NEXT_PUBLIC_SENTRY_RELEASE,
  // Performance: amostra de 100% das navegações (o GlitchTip também mostra transações)
  tracesSampleRate: 1.0,
  initialScope: {
    tags: { app: "ppw_client", runtime: "browser" },
  },
  debug: process.env.NEXT_PUBLIC_SENTRY_DEBUG === "true",
});

// Mede a navegação entre páginas do App Router
export const onRouterTransitionStart = Sentry.captureRouterTransitionStart;

// Perfil já escolhido em visitas anteriores: entra no evento mesmo se o erro acontecer antes
// do cabeçalho terminar de carregar a lista de usuários (o nome é completado pelo DeliveryNav)
try {
  const usuarioId = localStorage.getItem("delivery:usuarioId");
  if (usuarioId) Sentry.setUser({ id: usuarioId });
} catch {
  // Navegação privada sem storage: segue sem usuário
}
