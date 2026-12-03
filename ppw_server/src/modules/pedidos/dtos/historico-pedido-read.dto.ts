import { Papel } from '../../../domain/entities/usuario.entity';
import { StatusPedido } from '../../../domain/value-objects/status-pedido';

// Uma linha da trilha de auditoria (GET /pedidos/:id/historico), com o autor já resolvido
export interface HistoricoPedidoReadDto {
  id: number;
  acao: string;
  estadoAnterior: StatusPedido | null;
  novoEstado: StatusPedido;
  // false para alterações de itens (o pedido ficou na mesma etapa)
  mudouEtapa: boolean;
  autor: { id: string; nome: string; papel: Papel };
  justificativa: string | null;
  detalhes: Record<string, unknown> | null;
  criadoEm: string;
}
