import { StatusPedido } from '../../../domain/value-objects/status-pedido';

// Projeção PÚBLICA para o cliente final (GET /acompanhamento/:id).
// Só o necessário: primeiro nome, itens e a linha do tempo. Sem telefone, endereço, autores,
// justificativas internas nem ações.
export interface AcompanhamentoPedidoReadDto {
  id: string;
  numero: number;
  cliente: string;
  itens: { nome: string; quantidade: number }[];
  total: number;
  status: StatusPedido;
  prazoPreparoEm: string | null;
  atrasado: boolean;
  linhaDoTempo: { status: StatusPedido; em: string }[];
}
