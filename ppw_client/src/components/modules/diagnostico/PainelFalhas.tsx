"use client";

import { Bug, DatabaseZap, FileWarning, ServerCrash, TriangleAlert } from "lucide-react";
import Link from "next/link";
import React from "react";
import { confirmarPedidoNoServidor } from "@/app/pedidos/testes/actions";
import { EVENTO_DERRUBAR_LAYOUT } from "@/components/modules/diagnostico/GatilhoFalhaGlobal";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { marcarCenarioDeTeste } from "@/lib/monitoramento";

// Painel com os disparadores intencionais de falha usados para validar error.tsx,
// global-error.tsx e o envio dos eventos para o GlitchTip.
export function PainelFalhas() {
  return (
    <main className="container mx-auto space-y-4 px-4 py-8">
      <div>
        <h1 className="flex items-center gap-2 text-2xl font-bold">
          <Bug className="size-6" /> Painel de testes de falha
        </h1>
        <p className="text-sm text-muted-foreground">
          Cada botão quebra o sistema de um jeito diferente. Os erros aparecem na tela de falha e chegam
          ao GlitchTip com stack trace, ambiente e o perfil selecionado no topo.
        </p>
      </div>

      <Alert>
        <TriangleAlert />
        <AlertTitle>Somente para testes</AlertTitle>
        <AlertDescription>
          Nenhum pedido real é criado ou alterado por este painel.
        </AlertDescription>
      </Alert>

      <div className="grid gap-4 md:grid-cols-2">
        <CenarioFormularioClient />
        <CenarioServerComponent />
        <CenarioServerAction />
        <CenarioLayoutRaiz />
      </div>
    </main>
  );
}

// Cenário 1: erro de renderização no navegador
function CenarioFormularioClient() {
  const [cliente, setCliente] = React.useState("Mesa 12");
  const [quebrar, setQuebrar] = React.useState(false);

  // Erro lançado DURANTE a renderização: é isso que um error boundary consegue pegar
  // (erros dentro de onClick não chegam ao boundary)
  if (quebrar) {
    throw new Error("Falha ao processar formulário no client");
  }

  function finalizar(e: React.FormEvent) {
    e.preventDefault();
    marcarCenarioDeTeste("1-client-render", { formulario: "finalizar pedido", cliente, itens: 3, totalCentavos: 8790 });
    setQuebrar(true);
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <FileWarning className="size-4" /> 1. Erro de renderização (client)
        </CardTitle>
        <CardDescription>
          O formulário de finalizar pedido quebra no navegador. Testa o <code>pedidos/error.tsx</code> e a
          recuperação com <code>reset()</code>.
        </CardDescription>
      </CardHeader>
      <form onSubmit={finalizar}>
        <CardContent className="space-y-1.5">
          <Label htmlFor="cliente-client">Cliente</Label>
          <Input id="cliente-client" value={cliente} onChange={(e) => setCliente(e.target.value)} />
        </CardContent>
        <CardFooter className="mt-4">
          <Button type="submit" variant="destructive">
            Finalizar pedido (forçar erro)
          </Button>
        </CardFooter>
      </form>
    </Card>
  );
}

// Cenário 2: Server Component que lança antes de renderizar
function CenarioServerComponent() {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <DatabaseZap className="size-4" /> 2. Queda do banco (Server Component)
        </CardTitle>
        <CardDescription>
          Abre a fila da cozinha, um Server Component assíncrono que busca os pedidos no servidor. O banco
          está fora do ar, então a exceção acontece antes de qualquer HTML ser gerado.
        </CardDescription>
      </CardHeader>
      <CardFooter className="mt-auto">
        <Button variant="destructive" asChild>
          <Link href="/pedidos/testes/servidor" onClick={() => marcarCenarioDeTeste("2-server-component")}>
            Abrir fila da cozinha (forçar erro)
          </Link>
        </Button>
      </CardFooter>
    </Card>
  );
}

// Cenário 2b: Server Action que falha
function CenarioServerAction() {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <ServerCrash className="size-4" /> 2b. Transação abortada (Server Action)
        </CardTitle>
        <CardDescription>
          Envia o pedido para uma Server Action que simula o banco abortando a transação. O erro é registrado
          no servidor e a tela de falha aparece no navegador.
        </CardDescription>
      </CardHeader>
      <form
        action={confirmarPedidoNoServidor}
        onSubmit={(e) =>
          marcarCenarioDeTeste("2b-server-action", { cliente: new FormData(e.currentTarget).get("cliente") })
        }
      >
        <CardContent className="space-y-1.5">
          <Label htmlFor="cliente-action">Cliente</Label>
          <Input id="cliente-action" name="cliente" defaultValue="Delivery · Rua das Flores, 120" />
        </CardContent>
        <CardFooter className="mt-4">
          <Button type="submit" variant="destructive">
            Confirmar no servidor (forçar erro)
          </Button>
        </CardFooter>
      </form>
    </Card>
  );
}

// Cenário 3: erro no root layout -> global-error.tsx
function CenarioLayoutRaiz() {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <TriangleAlert className="size-4" /> 3. Colapso do layout raiz (global-error)
        </CardTitle>
        <CardDescription>
          Quebra um componente do <code>app/layout.tsx</code>, fora de qualquer <code>error.tsx</code>. A
          página inteira é trocada pelo <code>app/global-error.tsx</code>, que tem o próprio{" "}
          <code>&lt;html&gt;</code> e <code>&lt;body&gt;</code>.
        </CardDescription>
      </CardHeader>
      <CardFooter className="mt-auto">
        <Button variant="destructive" onClick={() => window.dispatchEvent(new Event(EVENTO_DERRUBAR_LAYOUT))}>
          Derrubar layout raiz (forçar erro)
        </Button>
      </CardFooter>
    </Card>
  );
}
