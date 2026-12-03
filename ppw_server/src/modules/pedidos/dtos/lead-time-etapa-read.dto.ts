import { StatusPedido } from '../../../domain/value-objects/status-pedido';

// Quanto tempo, em média, os pedidos ficam em cada coluna do kanban (GET /pedidos/metricas/lead-time)
export interface LeadTimeEtapaReadDto {
  status: StatusPedido;
  pedidos: number;
  mediaMin: number;
  maximoMin: number;
}
