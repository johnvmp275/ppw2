import { Papel, StatusPedido } from "@/lib/delivery";

// Contratos de LEITURA do módulo de pedidos (lado Query do CQRS).
// Espelham os Read DTOs do servidor (ppw_server/src/modules/pedidos/dtos): cada tela tem a sua
// projeção. Nada aqui é enviado de volta para o servidor; para mudar algo, use os commands.

// Uma ação da máquina de estados que o perfil atual pode executar agora.
// Quem decide a lista é o servidor; o front só desenha os botões.
export interface AcaoDisponivel {
  nome: string;
  rotulo: string;
  destino: StatusPedido;
  exigeJustificativa: boolean;
}

// O mínimo para desenhar botões de ação e enviar um command (id + versão vista)
export interface PedidoComAcoes {
  id: string;
  numero: number;
  versao: number;
  acoesDisponiveis: AcaoDisponivel[];
}

// GET /pedidos e GET /pedidos/:id/resumo — kanban da cozinha e lista de pedidos
export interface PedidoResumo extends PedidoComAcoes {
  cliente: string;
  telefone: string;
  endereco: string;
  observacao: string;
  status: StatusPedido;
  itens: { produtoId: string; nome: string; quantidade: number }[];
  // "2× Marmita, 1× Refrigerante", pronto para a coluna da tabela
  resumoItens: string;
  quantidadeItens: number;
  total: number;
  valorPerda: number;
  entregadorNome: string | null;
  prazoPreparoEm: string | null;
  atrasado: boolean;
  criadoEm: string;
  atualizadoEm: string;
}

export interface ItemDetalhe {
  produtoId: string;
  nome: string;
  precoUnitario: number;
  quantidade: number;
  subtotal: number;
  tempoPreparoMin: number;
  reservaEstoque: boolean;
}

// GET /pedidos/:id — tela do pedido (formulário de adicionais/remoções + ações)
export interface PedidoDetalhe extends PedidoComAcoes {
  cliente: string;
  telefone: string;
  endereco: string;
  observacao: string;
  status: StatusPedido;
  itens: ItemDetalhe[];
  total: number;
  valorPerda: number;
  tempoPreparoMin: number;
  prazoPreparoEm: string | null;
  atrasado: boolean;
  lancadoPor: { id: string; nome: string };
  entregador: { id: string; nome: string } | null;
  // O servidor diz se o formulário fica habilitado para este perfil (o front não repete a regra)
  alteracao: {
    permitida: boolean;
    bloqueio: 'PERFIL' | 'ETAPA' | null;
    exigeJustificativa: boolean;
  };
  criadoEm: string;
  atualizadoEm: string;
}

// GET /pedidos/:id/historico
export interface HistoricoPedido {
  id: number;
  acao: string;
  estadoAnterior: StatusPedido | null;
  novoEstado: StatusPedido;
  mudouEtapa: boolean;
  autor: { id: string; nome: string; papel: Papel };
  justificativa: string | null;
  detalhes: Record<string, unknown> | null;
  criadoEm: string;
}

// GET /pedidos/metricas/lead-time
export interface LeadTimeEtapa {
  status: StatusPedido;
  pedidos: number;
  mediaMin: number;
  maximoMin: number;
}

// GET /acompanhamento/:id — visão pública do cliente final
export interface Acompanhamento {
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
