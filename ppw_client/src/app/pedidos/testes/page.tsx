import { PainelFalhas } from "@/components/modules/diagnostico/PainelFalhas";

export const metadata = { title: "Painel de testes de falha · Cozinha Delivery" };

// Fica dentro de /pedidos, então os erros dos cenários 1 e 2 caem em app/pedidos/error.tsx
export default function PainelFalhasPage() {
  return <PainelFalhas />;
}
