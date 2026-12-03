import { MaquinaEstadosPedido } from '../../../domain/state-machine/maquina-estados-pedido';
import { TransicaoPedidoReadDto } from '../dtos/transicao-pedido-read.dto';
import { ListTransicoesPedidoQuery } from './list-transicoes-pedido.query';

// Tabela de transições e papéis (documentação viva da máquina de estados). Não acessa o banco.
export class ListTransicoesPedidoHandler {
  constructor(private readonly maquina: MaquinaEstadosPedido) {}

  execute(_query: ListTransicoesPedidoQuery): TransicaoPedidoReadDto[] {
    return this.maquina.transicoes();
  }
}
