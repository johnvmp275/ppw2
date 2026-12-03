import { Usuario } from '../../../domain/entities/usuario.entity';

// Parâmetros de GET /pedidos/:id/resumo (o kanban atualiza um card só quando chega um evento SSE)
export class GetPedidoResumoByIdQuery {
  constructor(
    readonly pedidoId: string,
    readonly leitor: Usuario,
  ) {}
}
