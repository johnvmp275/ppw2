import { Usuario } from '../../../domain/entities/usuario.entity';
import { TransicaoPedidoCommand } from './shared/transicao-pedido.command';

// O pedido chegou ao cliente (EM_ROTA_DE_ENTREGA -> ENTREGUE).
export class ConfirmarEntregaCommand extends TransicaoPedidoCommand {
  constructor(pedidoId: string, versao: number, autor: Usuario) {
    super(pedidoId, versao, autor);
  }
}
