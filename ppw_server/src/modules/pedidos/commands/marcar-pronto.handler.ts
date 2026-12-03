import { MarcarProntoCommand } from './marcar-pronto.command';
import { TransicaoPedidoHandler } from './shared/transicao-pedido.handler';

// Regra: MarcarProntoAcao (cozinha/gerente; guarda temporal do SLA).
// Os passos da transação estão em TransicaoPedidoHandler. Retorna só o id do pedido.
export class MarcarProntoHandler extends TransicaoPedidoHandler<MarcarProntoCommand> {
  protected readonly acao = 'MARCAR_PRONTO';
}
