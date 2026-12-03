import { StatusPedido } from './status-pedido';

// O mínimo do pedido que as regras de EXIBIÇÃO precisam: quais ações aparecem para o perfil
// e se o preparo está atrasado.
//
// A entidade Pedido satisfaz esta interface (lado de escrita). Uma linha lida direto do banco
// também satisfaz (lado de leitura, CQRS). Assim as queries reaproveitam a mesma regra sem
// precisar reconstruir o agregado inteiro com Pedido.restaurar().
export interface SituacaoPedido {
  readonly status: StatusPedido;
  readonly entregadorId: string | null;
  readonly prazoPreparoEm: Date | null;
}

// SLA estourado: o preparo começou e o prazo passou sem o pedido ficar pronto
export function estaAtrasado(situacao: SituacaoPedido, agora = new Date()): boolean {
  return situacao.status === 'EM_PREPARO' && !!situacao.prazoPreparoEm && agora > situacao.prazoPreparoEm;
}
