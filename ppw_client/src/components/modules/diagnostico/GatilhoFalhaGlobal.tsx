"use client";

import { marcarCenarioDeTeste } from "@/lib/monitoramento";
import React from "react";

// Cenário 3 do painel de testes: fica no root layout (fora de qualquer error.tsx).
// Quando recebe o evento, lança durante a renderização. Como nenhum error.tsx cobre o
// root layout, quem assume é o app/global-error.tsx.
export const EVENTO_DERRUBAR_LAYOUT = "delivery:derrubar-layout";

export function GatilhoFalhaGlobal() {
  const [derrubar, setDerrubar] = React.useState(false);

  React.useEffect(() => {
    const aoReceber = () => {
      marcarCenarioDeTeste("3-layout-raiz", { componente: "GatilhoFalhaGlobal (app/layout.tsx)" });
      setDerrubar(true);
    };
    window.addEventListener(EVENTO_DERRUBAR_LAYOUT, aoReceber);
    return () => window.removeEventListener(EVENTO_DERRUBAR_LAYOUT, aoReceber);
  }, []);

  if (derrubar) {
    throw new Error("Falha crítica no layout raiz: sessão do operador do PDV corrompida");
  }
  return null;
}
