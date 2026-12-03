import { DevolverAoPreparoCommand } from './devolver-ao-preparo.command';
import { TransicaoPedidoHandler } from './shared/transicao-pedido.handler';

// Regra: DevolverAoPreparoAcao (cozinha/gerente; justificativa obrigatória).
// Os passos da transação estão em TransicaoPedidoHandler. Retorna só o id do pedido.
export class DevolverAoPreparoHandler extends TransicaoPedidoHandler<DevolverAoPreparoCommand> {
  protected readonly acao = 'DEVOLVER_AO_PREPARO';
}
