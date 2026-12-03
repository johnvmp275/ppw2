import { DespacharPedidoCommand } from './despachar-pedido.command';
import { TransicaoPedidoHandler } from './shared/transicao-pedido.handler';

// Regra: DespacharAcao (só entregador; limite de entregas simultâneas consultado com FOR UPDATE).
// Os passos da transação estão em TransicaoPedidoHandler. Retorna só o id do pedido.
export class DespacharPedidoHandler extends TransicaoPedidoHandler<DespacharPedidoCommand> {
  protected readonly acao = 'DESPACHAR';
}
