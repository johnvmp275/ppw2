import { Usuario } from '../../../domain/entities/usuario.entity';
import { TransicaoPedidoCommand } from './shared/transicao-pedido.command';

// A cozinha terminou o pedido (EM_PREPARO -> PRONTO_PARA_RETIRADA).
// A justificativa só é exigida se o prazo de preparo (SLA) já estourou.
export class MarcarProntoCommand extends TransicaoPedidoCommand {
  constructor(pedidoId: string, versao: number, autor: Usuario, justificativa?: string) {
    super(pedidoId, versao, autor, justificativa);
  }
}
