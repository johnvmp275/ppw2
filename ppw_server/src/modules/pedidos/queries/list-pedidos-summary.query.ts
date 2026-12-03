import { Usuario } from '../../../domain/entities/usuario.entity';

// Parâmetros de GET /pedidos?status=
export class ListPedidosSummaryQuery {
  constructor(
    // Quem está olhando: define quais botões (ações) vêm em cada pedido
    readonly leitor: Usuario,
    readonly status?: string,
  ) {}
}
