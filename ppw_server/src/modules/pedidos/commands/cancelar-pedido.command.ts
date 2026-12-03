import { Usuario } from '../../../domain/entities/usuario.entity';
import { TransicaoPedidoCommand } from './shared/transicao-pedido.command';

// Cancela o pedido em qualquer etapa antes da entrega (-> CANCELADO). Sempre justificado.
// O que já foi produzido vira perda; o que estava lacrado volta ao estoque.
export class CancelarPedidoCommand extends TransicaoPedidoCommand {
  constructor(pedidoId: string, versao: number, autor: Usuario, justificativa: string) {
    super(pedidoId, versao, autor, justificativa);
  }
}
