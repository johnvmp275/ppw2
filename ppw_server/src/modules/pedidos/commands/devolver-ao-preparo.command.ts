import { Usuario } from '../../../domain/entities/usuario.entity';
import { TransicaoPedidoCommand } from './shared/transicao-pedido.command';

// Algo deu errado na conferência da embalagem (PRONTO_PARA_RETIRADA -> EM_PREPARO). Sempre justificado.
export class DevolverAoPreparoCommand extends TransicaoPedidoCommand {
  constructor(pedidoId: string, versao: number, autor: Usuario, justificativa: string) {
    super(pedidoId, versao, autor, justificativa);
  }
}
