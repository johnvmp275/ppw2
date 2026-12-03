import { ConfirmarEntregaCommand } from './confirmar-entrega.command';
import { TransicaoPedidoHandler } from './shared/transicao-pedido.handler';

// Regra: ConfirmarEntregaAcao (o entregador do pedido ou o gerente).
// Os passos da transação estão em TransicaoPedidoHandler. Retorna só o id do pedido.
export class ConfirmarEntregaHandler extends TransicaoPedidoHandler<ConfirmarEntregaCommand> {
  protected readonly acao = 'CONFIRMAR_ENTREGA';
}
