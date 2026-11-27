"use server";

import * as Sentry from "@sentry/nextjs";

// Cenário 2b: Server Action que falha ao "gravar" o pedido, como se o banco abortasse a transação.
// O erro é capturado no servidor (onRequestError) e reaparece no navegador no error.tsx de /pedidos.
export async function confirmarPedidoNoServidor(formData: FormData) {
  const cliente = String(formData.get("cliente") ?? "");
  Sentry.setTag("cenario", "2b-server-action");
  Sentry.setContext("pedido", { cliente, origem: "painel de testes" });

  await new Promise((resolve) => setTimeout(resolve, 300)); // "latência" do banco
  throw new Error(`Falha ao gravar o pedido de ${cliente || "cliente sem nome"}: transação abortada pelo banco (simulação)`);
}
