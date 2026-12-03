import { LeadTimeEtapaReadDto } from '../dtos/lead-time-etapa-read.dto';
import { GetLeadTimePorEtapaQuery } from './get-lead-time-por-etapa.query';
import { PedidoLeituraRepository } from './shared/pedido-leitura.repository';

// Quanto tempo, em média, os pedidos ficam em cada coluna do kanban.
// Calculado no banco a partir da trilha de auditoria (window function LEAD).
export class GetLeadTimePorEtapaHandler {
  constructor(private readonly leitura: PedidoLeituraRepository) {}

  execute(_query: GetLeadTimePorEtapaQuery): Promise<LeadTimeEtapaReadDto[]> {
    return this.leitura.leadTimePorEtapa();
  }
}
