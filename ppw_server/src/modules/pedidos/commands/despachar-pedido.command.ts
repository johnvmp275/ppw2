import { Usuario } from '../../../domain/entities/usuario.entity';
import { TransicaoPedidoCommand } from './shared/transicao-pedido.command';

// O entregador sai com o pedido (PRONTO_PARA_RETIRADA -> EM_ROTA_DE_ENTREGA) e fica vinculado a ele.
export class DespacharPedidoCommand extends TransicaoPedidoCommand {
  constructor(pedidoId: string, versao: number, autor: Usuario) {
    super(pedidoId, versao, autor);
  }
}
