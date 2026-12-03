import { SituacaoPedido } from '../../../../domain/value-objects/situacao-pedido';
import { StatusPedido } from '../../../../domain/value-objects/status-pedido';

// Converte uma linha de leitura na SituacaoPedido que as regras de exibição do domínio
// esperam (ações disponíveis, atraso). Não reconstrói o agregado.
export function situacaoDe(linha: {
  status: StatusPedido;
  prazoPreparoEm: string | null;
  entregadorId: string | null;
}): SituacaoPedido {
  return {
    status: linha.status,
    entregadorId: linha.entregadorId,
    prazoPreparoEm: linha.prazoPreparoEm ? new Date(linha.prazoPreparoEm) : null,
  };
}
