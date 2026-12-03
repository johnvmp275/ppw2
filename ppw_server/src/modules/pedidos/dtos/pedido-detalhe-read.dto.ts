import { BloqueioAlteracao } from '../../../domain/services/politica-alteracao-pedido';
import { StatusPedido } from '../../../domain/value-objects/status-pedido';
import { AcaoDisponivelReadDto } from './acao-disponivel-read.dto';

export interface ItemDetalheReadDto {
  produtoId: string;
  nome: string;
  // Preço gravado na venda (não muda se o cardápio mudar)
  precoUnitario: number;
  quantidade: number;
  subtotal: number;
  tempoPreparoMin: number;
  // Bebida/sobremesa lacrada: volta ao estoque se for removida
  reservaEstoque: boolean;
}

export interface PessoaReadDto {
  id: string;
  nome: string;
}

// Projeção para a TELA DO PEDIDO (GET /pedidos/:id): formulário de adicionais/remoções e botões
// de ação. Além dos dados, diz o que o perfil que pediu pode fazer, para o front não repetir regra.
export interface PedidoDetalheReadDto {
  id: string;
  numero: number;
  cliente: string;
  telefone: string;
  endereco: string;
  observacao: string;
  status: StatusPedido;
  versao: number;
  itens: ItemDetalheReadDto[];
  total: number;
  valorPerda: number;
  // Maior tempo de preparo entre os itens (os pratos são feitos em paralelo)
  tempoPreparoMin: number;
  prazoPreparoEm: string | null;
  atrasado: boolean;
  lancadoPor: PessoaReadDto;
  entregador: PessoaReadDto | null;
  acoesDisponiveis: AcaoDisponivelReadDto[];
  alteracao: {
    // O formulário de itens fica habilitado?
    permitida: boolean;
    // Se não: por causa do perfil ou da etapa do pedido
    bloqueio: BloqueioAlteracao;
    exigeJustificativa: boolean;
  };
  criadoEm: string;
  atualizadoEm: string;
}
