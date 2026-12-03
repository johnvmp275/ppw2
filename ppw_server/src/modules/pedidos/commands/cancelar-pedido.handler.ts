import { CancelarPedidoCommand } from './cancelar-pedido.command';
import { TransicaoPedidoHandler } from './shared/transicao-pedido.handler';

// Regra: CancelarAcao (atendente só antes do preparo; depois, só o gerente; rollback parcial de estoque).
// Os passos da transação estão em TransicaoPedidoHandler. Retorna só o id do pedido.
export class CancelarPedidoHandler extends TransicaoPedidoHandler<CancelarPedidoCommand> {
  protected readonly acao = 'CANCELAR';
}
