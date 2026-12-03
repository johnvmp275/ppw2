import { Papel } from '../../../domain/entities/usuario.entity';
import { StatusPedido } from '../../../domain/value-objects/status-pedido';

// Uma linha da tabela de transições (GET /pedidos/maquina-estados)
export interface TransicaoPedidoReadDto {
  acao: string;
  rotulo: string;
  origem: StatusPedido;
  destino: StatusPedido;
  papeis: readonly Papel[];
}
