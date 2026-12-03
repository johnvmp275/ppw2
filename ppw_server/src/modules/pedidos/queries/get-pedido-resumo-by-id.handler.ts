import { NotFoundError } from '../../../domain/errors/domain.error';
import { MaquinaEstadosPedido } from '../../../domain/state-machine/maquina-estados-pedido';
import { PedidoResumoReadDto } from '../dtos/pedido-resumo-read.dto';
import { GetPedidoResumoByIdQuery } from './get-pedido-resumo-by-id.query';
import { PedidoLeituraRepository } from './shared/pedido-leitura.repository';
import { projetarResumo } from './shared/projetar-resumo';

// Mesmo formato de um item de GET /pedidos, para um pedido só
export class GetPedidoResumoByIdHandler {
  constructor(
    private readonly leitura: PedidoLeituraRepository,
    private readonly maquina: MaquinaEstadosPedido,
  ) {}

  async execute(query: GetPedidoResumoByIdQuery): Promise<PedidoResumoReadDto> {
    const [linha] = await this.leitura.listarResumos({ pedidoId: query.pedidoId });
    if (!linha) {
      throw new NotFoundError(`O pedido com o id = ${query.pedidoId} não foi encontrado`);
    }
    return projetarResumo(linha, query.leitor, this.maquina, new Date());
  }
}
