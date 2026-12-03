import { Usuario } from '../../../../domain/entities/usuario.entity';

// Base dos commands que movem o pedido no fluxo (uma subclasse por intenção de negócio:
// IniciarPreparoCommand, CancelarPedidoCommand...). Nunca existe um "UpdateStatusCommand"
// genérico: quem chama diz O QUE quer fazer, e não para qual status quer ir.
export abstract class TransicaoPedidoCommand {
  protected constructor(
    readonly pedidoId: string,
    // Versão do pedido que o usuário estava vendo (bloqueio otimista: 409 se mudou)
    readonly versao: number,
    // Quem executa. O papel foi lido do banco pelo guard, nunca do corpo da requisição
    readonly autor: Usuario,
    readonly justificativa?: string,
  ) {}
}
