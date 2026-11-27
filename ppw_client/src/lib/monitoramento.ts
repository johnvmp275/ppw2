import * as Sentry from "@sentry/nextjs";

// Os botões do painel /pedidos/testes marcam o evento com o cenário que está sendo testado.
// No navegador o escopo do Sentry dura a sessão inteira, então a marca precisa ser limpa
// depois que o erro é enviado; senão o próximo erro (real ou de teste) herdaria o cenário anterior.
export type CenarioDeTeste = "1-client-render" | "2-server-component" | "2b-server-action" | "3-layout-raiz";

export function marcarCenarioDeTeste(cenario: CenarioDeTeste, contexto?: Record<string, unknown>) {
  Sentry.setTag("cenario", cenario);
  Sentry.setContext("cenario_de_teste", { cenario, ...contexto });
}

export function limparCenarioDeTeste() {
  Sentry.setTag("cenario", undefined);
  Sentry.setContext("cenario_de_teste", null);
}
