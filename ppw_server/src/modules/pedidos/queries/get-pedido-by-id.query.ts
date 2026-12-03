import { Usuario } from '../../../domain/entities/usuario.entity';

// Parâmetros de GET /pedidos/:id (tela do pedido)
export class GetPedidoByIdQuery {
  constructor(
    readonly pedidoId: string,
    // Quem está olhando: define as ações e se o formulário de itens fica habilitado
    readonly leitor: Usuario,
  ) {}
}
