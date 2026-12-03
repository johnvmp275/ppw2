import { ValidationError } from '../../../domain/errors/domain.error';
import { MaquinaEstadosPedido } from '../../../domain/state-machine/maquina-estados-pedido';
import { isStatusPedido } from '../../../domain/value-objects/status-pedido';
import { PedidoResumoReadDto } from '../dtos/pedido-resumo-read.dto';
import { ListPedidosSummaryQuery } from './list-pedidos-summary.query';
import { PedidoLeituraRepository } from './shared/pedido-leitura.repository';
import { projetarResumo } from './shared/projetar-resumo';

// Kanban da cozinha e lista de pedidos. Uma consulta só (pedidos + itens + entregador agregados
// no SQL), sem reconstruir entidades e sem efeito colateral.
export class ListPedidosSummaryHandler {
  constructor(
    private readonly leitura: PedidoLeituraRepository,
    private readonly maquina: MaquinaEstadosPedido,
  ) {}

  async execute(query: ListPedidosSummaryQuery): Promise<PedidoResumoReadDto[]> {
    // Validação do PARÂMETRO de busca (filtro inválido = 400), não de regra de escrita
    if (query.status !== undefined && !isStatusPedido(query.status)) {
      throw new ValidationError(`Status inválido para filtro: ${query.status}`);
    }
    const agora = new Date();
    const linhas = await this.leitura.listarResumos({ status: query.status });
    return linhas.map((linha) => projetarResumo(linha, query.leitor, this.maquina, agora));
  }
}
