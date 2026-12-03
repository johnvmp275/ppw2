import { StatusPedido } from '../value-objects/status-pedido';

export interface NovoRegistroHistorico {
  pedidoId: string;
  acao: string;
  // null só na criação do pedido
  estadoAnterior: StatusPedido | null;
  novoEstado: StatusPedido;
  autorId: string;
  justificativa: string | null;
  detalhes: Record<string, unknown> | null;
}

// Trilha de auditoria (lado de escrita). Só existe "registrar": a tabela é append-only
// (um trigger no banco recusa UPDATE e DELETE). Ler a trilha e calcular o lead time são
// queries (modules/pedidos/queries), com modelo de leitura próprio.
export abstract class HistoricoRepository {
  abstract registrar(registro: NovoRegistroHistorico): Promise<void>;
}
