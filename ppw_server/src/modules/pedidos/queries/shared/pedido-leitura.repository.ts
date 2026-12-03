import { StatusPedido } from '../../../../domain/value-objects/status-pedido';
import { AcompanhamentoPedidoReadDto } from '../../dtos/acompanhamento-pedido-read.dto';
import { HistoricoPedidoReadDto } from '../../dtos/historico-pedido-read.dto';
import { LeadTimeEtapaReadDto } from '../../dtos/lead-time-etapa-read.dto';
import { PedidoDetalheReadDto } from '../../dtos/pedido-detalhe-read.dto';
import { PedidoResumoReadDto } from '../../dtos/pedido-resumo-read.dto';

// O banco entrega a projeção quase pronta (joins, somas, textos). Ficam de fora só os campos
// que dependem de QUEM pergunta (ações do perfil) ou de QUANDO pergunta (atrasado agora?):
// esses o query handler calcula.
export type ProjecaoPedidoResumo = Omit<PedidoResumoReadDto, 'acoesDisponiveis' | 'atrasado'> & {
  // Necessário para a regra "o entregador só confirma a própria entrega"; não vai para a tela
  entregadorId: string | null;
};

export type ProjecaoPedidoDetalhe = Omit<PedidoDetalheReadDto, 'acoesDisponiveis' | 'atrasado' | 'alteracao'>;

export type ProjecaoAcompanhamento = Omit<AcompanhamentoPedidoReadDto, 'atrasado'>;

export interface FiltroResumos {
  status?: StatusPedido;
  pedidoId?: string;
}

// Modelo de LEITURA dos pedidos (lado Query do CQRS).
//
// Diferente de PedidoRepository (lado de escrita), aqui:
//  - não existe Pedido.restaurar(): o SQL devolve direto o formato que a tela usa;
//  - não existe FOR UPDATE, UPDATE, INSERT nem transação: nenhum método altera estado;
//  - cada método é moldado para UMA necessidade (kanban, tela do pedido, cliente, métrica).
export abstract class PedidoLeituraRepository {
  abstract listarResumos(filtro: FiltroResumos): Promise<ProjecaoPedidoResumo[]>;
  abstract buscarDetalhe(pedidoId: string): Promise<ProjecaoPedidoDetalhe | null>;
  // null = o pedido não existe
  abstract listarHistorico(pedidoId: string): Promise<HistoricoPedidoReadDto[] | null>;
  abstract buscarAcompanhamento(pedidoId: string): Promise<ProjecaoAcompanhamento | null>;
  abstract leadTimePorEtapa(): Promise<LeadTimeEtapaReadDto[]>;
}
