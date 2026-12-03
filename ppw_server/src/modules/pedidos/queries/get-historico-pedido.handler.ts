import { NotFoundError } from '../../../domain/errors/domain.error';
import { HistoricoPedidoReadDto } from '../dtos/historico-pedido-read.dto';
import { GetHistoricoPedidoQuery } from './get-historico-pedido.query';
import { PedidoLeituraRepository } from './shared/pedido-leitura.repository';

// Trilha de auditoria de um pedido, em ordem, com nome e papel do autor (JOIN no SQL)
export class GetHistoricoPedidoHandler {
  constructor(private readonly leitura: PedidoLeituraRepository) {}

  async execute(query: GetHistoricoPedidoQuery): Promise<HistoricoPedidoReadDto[]> {
    const historico = await this.leitura.listarHistorico(query.pedidoId);
    if (!historico) {
      throw new NotFoundError(`O pedido com o id = ${query.pedidoId} não foi encontrado`);
    }
    return historico;
  }
}
