import { Usuario } from '../../../domain/entities/usuario.entity';
import { TransicaoPedidoCommand } from './shared/transicao-pedido.command';

// A cozinha começa a preparar o pedido (RECEBIDO -> EM_PREPARO). Começa a contar o SLA.
export class IniciarPreparoCommand extends TransicaoPedidoCommand {
  constructor(pedidoId: string, versao: number, autor: Usuario) {
    super(pedidoId, versao, autor);
  }
}
