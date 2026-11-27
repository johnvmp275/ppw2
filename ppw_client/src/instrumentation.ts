// Ganchos de servidor do Next.js: register() roda uma vez quando o servidor sobe.
import * as Sentry from "@sentry/nextjs";

export async function register() {
  if (process.env.NEXT_RUNTIME === "nodejs") await import("./sentry.server.config");
  if (process.env.NEXT_RUNTIME === "edge") await import("./sentry.edge.config");
}

// Toda exceção de Server Component, Server Action ou rota que o Next capturar no servidor
// vai para o GlitchTip com o stack trace ORIGINAL. No navegador, em produção, o error.tsx só
// recebe uma mensagem genérica + digest (o Next esconde detalhes do servidor do usuário).
export const onRequestError = Sentry.captureRequestError;
