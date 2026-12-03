import { Pedido } from '../entities/pedido.entity';
import { ConsultasTransicao } from '../state-machine/acao-pedido';

// Contrato de persistência do agregado Pedido. Só o LADO DE ESCRITA (commands) usa este
// repositório, sempre dentro de uma transação do UnitOfWork.
// As telas não leem pedidos por aqui: as queries têm o próprio modelo de leitura
// (modules/pedidos/queries/pedido-leitura.repository.ts), sem reconstruir a entidade.
export abstract class PedidoRepository implements ConsultasTransicao {
  // SELECT ... FOR UPDATE: trava a linha até o fim da transação (bloqueio pessimista)
  abstract findByIdParaAtualizar(id: string): Promise<Pedido | null>;
  // Grava pedido + itens e preenche o número vindo da SEQUENCE
  abstract create(pedido: Pedido): Promise<void>;
  // UPDATE ... WHERE versao = :versao (bloqueio otimista). Lança ConflitoError se outra
  // transação gravou antes. Substitui os itens do pedido.
  abstract update(pedido: Pedido): Promise<void>;
  abstract contarEntregasEmRota(entregadorId: string): Promise<number>;
}
