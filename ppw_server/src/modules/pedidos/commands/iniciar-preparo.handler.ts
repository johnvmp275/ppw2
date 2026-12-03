import { IniciarPreparoCommand } from './iniciar-preparo.command';
import { TransicaoPedidoHandler } from './shared/transicao-pedido.handler';

// Regra: IniciarPreparoAcao (cozinha/gerente; define o prazo de preparo).
// Os passos da transação estão em TransicaoPedidoHandler. Retorna só o id do pedido.
export class IniciarPreparoHandler extends TransicaoPedidoHandler<IniciarPreparoCommand> {
  protected readonly acao = 'INICIAR_PREPARO';
}
