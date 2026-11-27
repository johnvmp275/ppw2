"use client"; // Error boundaries precisam ser Client Components

import * as Sentry from "@sentry/nextjs";
import React from "react";
import { limparCenarioDeTeste } from "@/lib/monitoramento";

// Último nível de proteção: pega erros que acontecem no próprio root layout (app/layout.tsx),
// como o cabeçalho com o seletor de perfil. Quando ele aparece, SUBSTITUI o root layout inteiro,
// por isso precisa ter suas próprias tags <html> e <body>.
// O globals.css (Tailwind) não é carregado aqui: os estilos ficam inline.
export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  React.useEffect(() => {
    Sentry.captureException(error, {
      level: "fatal",
      tags: {
        feature: "layout-raiz",
        boundary: "app/global-error.tsx",
        origem: error.digest ? "server-component" : "client",
      },
      extra: {
        rota: typeof window !== "undefined" ? window.location.pathname : undefined,
        digest: error.digest,
      },
    });
    limparCenarioDeTeste();
  }, [error]);

  return (
    <html lang="pt-BR">
      <body style={estilos.body}>
        <title>Sistema fora do ar · Cozinha Delivery</title>
        <main style={estilos.card}>
          <div style={estilos.icone} aria-hidden>
            !
          </div>
          <h1 style={estilos.titulo}>O sistema da cozinha saiu do ar</h1>
          <p style={estilos.texto}>
            Um erro inesperado derrubou a tela principal do PDV. Nenhum pedido foi perdido: tudo o que já
            foi confirmado está salvo no servidor. A equipe técnica já recebeu o alerta.
          </p>
          {error.digest && (
            <p style={estilos.detalhe}>
              Código do erro: <code>{error.digest}</code>
            </p>
          )}
          <div style={estilos.acoes}>
            <button type="button" style={estilos.botao} onClick={() => reset()}>
              Tentar novamente
            </button>
            <button type="button" style={estilos.botaoSecundario} onClick={() => window.location.assign("/")}>
              Recarregar o PDV
            </button>
          </div>
        </main>
      </body>
    </html>
  );
}

const estilos = {
  body: {
    margin: 0,
    minHeight: "100vh",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    padding: 16,
    background: "#f4f4f5",
    color: "#18181b",
    fontFamily: "system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif",
  },
  card: {
    maxWidth: 480,
    width: "100%",
    background: "#fff",
    border: "1px solid #e4e4e7",
    borderRadius: 12,
    padding: 24,
    boxShadow: "0 1px 2px rgba(0,0,0,.05)",
  },
  icone: {
    width: 40,
    height: 40,
    borderRadius: "50%",
    background: "#fee2e2",
    color: "#dc2626",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontWeight: 700,
    fontSize: 20,
  },
  titulo: { fontSize: 20, margin: "16px 0 8px" },
  texto: { fontSize: 14, lineHeight: 1.5, color: "#52525b", margin: 0 },
  detalhe: { fontSize: 12, color: "#71717a", marginTop: 12 },
  acoes: { display: "flex", gap: 8, flexWrap: "wrap", marginTop: 20 },
  botao: {
    background: "#18181b",
    color: "#fff",
    border: 0,
    borderRadius: 8,
    padding: "8px 14px",
    fontSize: 14,
    cursor: "pointer",
  },
  botaoSecundario: {
    background: "#fff",
    color: "#18181b",
    border: "1px solid #e4e4e7",
    borderRadius: 8,
    padding: "8px 14px",
    fontSize: 14,
    cursor: "pointer",
  },
} satisfies Record<string, React.CSSProperties>;
