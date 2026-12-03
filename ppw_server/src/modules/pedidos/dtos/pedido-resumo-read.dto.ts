import { StatusPedido } from '../../../domain/value-objects/status-pedido';
import { AcaoDisponivelReadDto } from './acao-disponivel-read.dto';

// Item como aparece no card do kanban: sem preço, sem flags de estoque
export interface ItemResumoReadDto {
  produtoId: string;
  nome: string;
  quantidade: number;
}

// Projeção para o KANBAN da cozinha e a LISTA de pedidos (GET /pedidos, GET /pedidos/:id/resumo).
// Já vem com os joins resolvidos (nome do entregador), totais calculados no banco e um texto
// pronto para a coluna "Itens". Não expõe a entidade nem colunas internas (criado_por_id, versão
// dos itens, preço unitário...).
export interface PedidoResumoReadDto {
  id: string;
  numero: number;
  cliente: string;
  telefone: string;
  endereco: string;
  observacao: string;
  status: StatusPedido;
  // Vai junto com os commands (bloqueio otimista)
  versao: number;
  itens: ItemResumoReadDto[];
  // "2× Marmita, 1× Refrigerante"
  resumoItens: string;
  quantidadeItens: number;
  total: number;
  valorPerda: number;
  // Nome de quem está levando o pedido (JOIN com usuarios), ou null
  entregadorNome: string | null;
  prazoPreparoEm: string | null;
  atrasado: boolean;
  acoesDisponiveis: AcaoDisponivelReadDto[];
  criadoEm: string;
  atualizadoEm: string;
}
