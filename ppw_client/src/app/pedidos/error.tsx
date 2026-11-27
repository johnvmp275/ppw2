"use client"; // Error boundaries precisam ser Client Components

import * as Sentry from "@sentry/nextjs";
import { ClipboardX, RotateCcw } from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import React from "react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { limparCenarioDeTeste } from "@/lib/monitoramento";

// Boundary do segmento /pedidos (lista, novo, edição e painel de testes).
// Pega erros de renderização dos componentes abaixo dele, tanto do navegador quanto de
// Server Components. O cabeçalho (root layout) continua de pé: só a área de pedidos é trocada.
export default function PedidosError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const [tentando, startTransition] = React.useTransition();
  const [eventId, setEventId] = React.useState<string>();

  // Envia para o GlitchTip assim que o fallback aparece
  React.useEffect(() => {
    const id = Sentry.captureException(error, {
      tags: {
        feature: "pedidos",
        boundary: "app/pedidos/error.tsx",
        // Erro vindo do servidor: o digest liga este evento ao evento do onRequestError
        origem: error.digest ? "server-component" : "client",
      },
      extra: {
        rota: pathname,
        digest: error.digest,
        mensagemExibida: error.message,
      },
    });
    setEventId(id);
    // O cenário do painel de testes vale só para este erro, não para os próximos
    limparCenarioDeTeste();
  }, [error, pathname]);

  // reset() limpa o estado de erro e renderiza o segmento de novo. Para erros de Server
  // Component, router.refresh() antes busca o conteúdo do servidor outra vez.
  function tentarNovamente() {
    startTransition(() => {
      router.refresh();
      reset();
    });
  }

  return (
    <main className="container mx-auto px-4 py-8">
      <Card className="mx-auto max-w-xl">
        <CardHeader>
          <div className="mb-2 flex size-10 items-center justify-center rounded-full bg-destructive/10 text-destructive">
            <ClipboardX className="size-5" />
          </div>
          <CardTitle className="text-xl">Não conseguimos abrir os pedidos agora</CardTitle>
          <CardDescription>
            A comanda não pôde ser carregada. Os pedidos já enviados para a cozinha continuam salvos e
            nenhum pagamento foi cobrado em dobro. Tente de novo em alguns segundos.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
          <Alert variant="destructive">
            <AlertTitle>O que aconteceu</AlertTitle>
            <AlertDescription>
              {error.digest
                ? "O servidor falhou ao buscar ou gravar os pedidos (possível queda do banco de pedidos)."
                : error.message}
            </AlertDescription>
          </Alert>
          <p className="text-xs text-muted-foreground">
            A equipe técnica já foi avisada automaticamente.
            {eventId && (
              <>
                {" "}Protocolo: <code className="font-mono">{eventId.slice(0, 8)}</code>
              </>
            )}
            {error.digest && (
              <>
                {" "}· digest: <code className="font-mono">{error.digest}</code>
              </>
            )}
          </p>
        </CardContent>
        <CardFooter className="flex flex-wrap gap-2">
          <Button onClick={tentarNovamente} disabled={tentando}>
            <RotateCcw className={tentando ? "animate-spin" : undefined} />
            {tentando ? "Recarregando..." : "Tentar novamente"}
          </Button>
          <Button variant="outline" asChild>
            <Link href="/">Voltar ao PDV</Link>
          </Button>
        </CardFooter>
      </Card>
    </main>
  );
}
