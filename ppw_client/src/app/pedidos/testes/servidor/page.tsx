import * as Sentry from "@sentry/nextjs";
import { connection } from "next/server";

// Cenário 2: Server Component assíncrono que busca a fila da cozinha antes de renderizar.
// O "banco" está fora do ar (porta 59999, onde ninguém escuta): o fetch falha com ECONNREFUSED,
// a página lança a exceção e nada é renderizado. Quem mostra a tela é app/pedidos/error.tsx.

// Endereço do banco/serviço de pedidos que "caiu" (pode ser trocado por env para testar)
const SERVICO_PEDIDOS = process.env.SIMULACAO_SERVICO_PEDIDOS_URL ?? "http://127.0.0.1:59999";

async function buscarFilaDaCozinha() {
  try {
    const resposta = await fetch(`${SERVICO_PEDIDOS}/pedidos?status=EM_PREPARO`, {
      cache: "no-store",
      signal: AbortSignal.timeout(3000),
    });
    return (await resposta.json()) as unknown[];
  } catch (causa) {
    throw new Error("Banco de pedidos indisponível: não foi possível carregar a fila da cozinha", {
      cause: causa,
    });
  }
}

export default async function FalhaServidorPage() {
  // Garante renderização a cada requisição (sem isso o build tentaria pré-renderizar a página)
  await connection();

  Sentry.setTag("cenario", "2-server-component");
  Sentry.setContext("simulacao", {
    servico: SERVICO_PEDIDOS,
    consulta: "pedidos?status=EM_PREPARO",
    descricao: "queda do banco antes da renderização",
  });

  const fila = await buscarFilaDaCozinha();

  // Nunca chega aqui enquanto o "banco" estiver fora do ar
  return (
    <main className="container mx-auto px-4 py-8">
      <h1 className="text-2xl font-bold">Fila da cozinha</h1>
      <p>{fila.length} pedido(s) em preparo.</p>
    </main>
  );
}
