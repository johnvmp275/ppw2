import { Papel } from '../../../domain/entities/usuario.entity';
import { arredondarMoeda } from '../../../domain/shared/normalizar';
import { StatusPedido } from '../../../domain/value-objects/status-pedido';
import { Sql } from '../../../infrastructure/database/postgres/database';
import { ehUuid } from '../../../infrastructure/database/postgres/repositories/uuid';
import { HistoricoPedidoReadDto } from '../dtos/historico-pedido-read.dto';
import { LeadTimeEtapaReadDto } from '../dtos/lead-time-etapa-read.dto';
import {
  FiltroResumos,
  PedidoLeituraRepository,
  ProjecaoAcompanhamento,
  ProjecaoPedidoDetalhe,
  ProjecaoPedidoResumo,
} from '../queries/shared/pedido-leitura.repository';

// Implementação do modelo de leitura em SQL. Só SELECT: nenhum método abre transação,
// trava linha (FOR UPDATE) ou grava. Usa o pool direto, sem passar pelo UnitOfWork.

const iso = (data: Date | string) => new Date(data).toISOString();
const isoOuNull = (data: Date | string | null) => (data ? iso(data) : null);
// pg devolve json já convertido; o PGlite pode devolver texto
const json = <T>(valor: unknown): T => (typeof valor === 'string' ? JSON.parse(valor) : valor) as T;

interface ResumoRow {
  id: string;
  numero: number;
  cliente: string;
  telefone: string;
  endereco: string;
  observacao: string;
  status: StatusPedido;
  versao: number;
  entregador_id: string | null;
  entregador_nome: string | null;
  prazo_preparo_em: Date | null;
  valor_perda: string;
  total: string;
  quantidade_itens: number;
  resumo_itens: string;
  itens: unknown;
  criado_em: Date;
  atualizado_em: Date;
}

interface DetalheRow {
  id: string;
  numero: number;
  cliente: string;
  telefone: string;
  endereco: string;
  observacao: string;
  status: StatusPedido;
  versao: number;
  prazo_preparo_em: Date | null;
  valor_perda: string;
  lancado_por_id: string;
  lancado_por_nome: string;
  entregador_id: string | null;
  entregador_nome: string | null;
  criado_em: Date;
  atualizado_em: Date;
}

interface ItemDetalheRow {
  produto_id: string;
  nome_produto: string;
  preco_unitario: string;
  quantidade: number;
  subtotal: string;
  tempo_preparo_min: number;
  reserva_estoque: boolean;
}

interface HistoricoRow {
  id: string;
  acao: string;
  estado_anterior: StatusPedido | null;
  novo_estado: StatusPedido;
  mudou_etapa: boolean;
  autor_id: string;
  autor_nome: string;
  autor_papel: Papel;
  justificativa: string | null;
  detalhes: unknown;
  criado_em: Date;
}

export class PgPedidoLeituraRepository implements PedidoLeituraRepository {
  constructor(private readonly sql: Sql) {}

  // Kanban e lista: UMA consulta agrega itens, total e entregador de todos os pedidos (sem N+1)
  async listarResumos(filtro: FiltroResumos): Promise<ProjecaoPedidoResumo[]> {
    if (filtro.pedidoId !== undefined && !ehUuid(filtro.pedidoId)) return [];

    const { rows } = await this.sql.query<ResumoRow>(
      `SELECT p.id, p.numero, p.cliente, p.telefone, p.endereco, p.observacao, p.status, p.versao,
              p.entregador_id, e.nome AS entregador_nome, p.prazo_preparo_em, p.valor_perda,
              p.criado_em, p.atualizado_em,
              COALESCE(sum(i.preco_unitario * i.quantidade), 0) AS total,
              COALESCE(sum(i.quantidade), 0)::int AS quantidade_itens,
              COALESCE(string_agg(i.quantidade || '× ' || i.nome_produto, ', ' ORDER BY i.nome_produto), '') AS resumo_itens,
              COALESCE(
                json_agg(json_build_object('produtoId', i.produto_id, 'nome', i.nome_produto, 'quantidade', i.quantidade)
                         ORDER BY i.nome_produto) FILTER (WHERE i.produto_id IS NOT NULL),
                '[]'::json) AS itens
         FROM pedidos p
         LEFT JOIN usuarios e ON e.id = p.entregador_id
         LEFT JOIN itens_pedido i ON i.pedido_id = p.id
        WHERE ($1::text IS NULL OR p.status = $1)
          AND ($2::uuid IS NULL OR p.id = $2)
        GROUP BY p.id, e.nome
        ORDER BY p.numero DESC`,
      [filtro.status ?? null, filtro.pedidoId ?? null],
    );

    return rows.map((r) => ({
      id: r.id,
      numero: r.numero,
      cliente: r.cliente,
      telefone: r.telefone,
      endereco: r.endereco,
      observacao: r.observacao,
      status: r.status,
      versao: r.versao,
      itens: json(r.itens),
      resumoItens: r.resumo_itens,
      quantidadeItens: r.quantidade_itens,
      total: arredondarMoeda(Number(r.total)),
      valorPerda: Number(r.valor_perda),
      entregadorId: r.entregador_id,
      entregadorNome: r.entregador_nome,
      prazoPreparoEm: isoOuNull(r.prazo_preparo_em),
      criadoEm: iso(r.criado_em),
      atualizadoEm: iso(r.atualizado_em),
    }));
  }

  async buscarDetalhe(pedidoId: string): Promise<ProjecaoPedidoDetalhe | null> {
    if (!ehUuid(pedidoId)) return null;

    const { rows } = await this.sql.query<DetalheRow>(
      `SELECT p.id, p.numero, p.cliente, p.telefone, p.endereco, p.observacao, p.status, p.versao,
              p.prazo_preparo_em, p.valor_perda, p.criado_em, p.atualizado_em,
              c.id AS lancado_por_id, c.nome AS lancado_por_nome,
              e.id AS entregador_id, e.nome AS entregador_nome
         FROM pedidos p
         JOIN usuarios c ON c.id = p.criado_por_id
         LEFT JOIN usuarios e ON e.id = p.entregador_id
        WHERE p.id = $1`,
      [pedidoId],
    );
    const p = rows[0];
    if (!p) return null;

    const { rows: itens } = await this.sql.query<ItemDetalheRow>(
      `SELECT produto_id, nome_produto, preco_unitario, quantidade, preco_unitario * quantidade AS subtotal,
              tempo_preparo_min, reserva_estoque
         FROM itens_pedido
        WHERE pedido_id = $1
        ORDER BY nome_produto`,
      [pedidoId],
    );

    return {
      id: p.id,
      numero: p.numero,
      cliente: p.cliente,
      telefone: p.telefone,
      endereco: p.endereco,
      observacao: p.observacao,
      status: p.status,
      versao: p.versao,
      itens: itens.map((i) => ({
        produtoId: i.produto_id,
        nome: i.nome_produto,
        precoUnitario: Number(i.preco_unitario),
        quantidade: i.quantidade,
        subtotal: Number(i.subtotal),
        tempoPreparoMin: i.tempo_preparo_min,
        reservaEstoque: i.reserva_estoque,
      })),
      total: arredondarMoeda(itens.reduce((soma, i) => soma + Number(i.subtotal), 0)),
      valorPerda: Number(p.valor_perda),
      tempoPreparoMin: Math.max(0, ...itens.map((i) => i.tempo_preparo_min)),
      prazoPreparoEm: isoOuNull(p.prazo_preparo_em),
      lancadoPor: { id: p.lancado_por_id, nome: p.lancado_por_nome },
      entregador: p.entregador_id ? { id: p.entregador_id, nome: p.entregador_nome ?? '' } : null,
      criadoEm: iso(p.criado_em),
      atualizadoEm: iso(p.atualizado_em),
    };
  }

  async listarHistorico(pedidoId: string): Promise<HistoricoPedidoReadDto[] | null> {
    if (!ehUuid(pedidoId)) return null;

    const { rows: existe } = await this.sql.query('SELECT 1 FROM pedidos WHERE id = $1', [pedidoId]);
    if (existe.length === 0) return null;

    const { rows } = await this.sql.query<HistoricoRow>(
      `SELECT h.id, h.acao, h.estado_anterior, h.novo_estado,
              h.estado_anterior IS DISTINCT FROM h.novo_estado AS mudou_etapa,
              h.justificativa, h.detalhes, h.criado_em,
              u.id AS autor_id, u.nome AS autor_nome, u.papel AS autor_papel
         FROM pedido_historico h
         JOIN usuarios u ON u.id = h.autor_id
        WHERE h.pedido_id = $1
        ORDER BY h.id`,
      [pedidoId],
    );
    return rows.map((r) => ({
      id: Number(r.id),
      acao: r.acao,
      estadoAnterior: r.estado_anterior,
      novoEstado: r.novo_estado,
      mudouEtapa: r.mudou_etapa,
      autor: { id: r.autor_id, nome: r.autor_nome, papel: r.autor_papel },
      justificativa: r.justificativa,
      detalhes: r.detalhes === null ? null : json(r.detalhes),
      criadoEm: iso(r.criado_em),
    }));
  }

  // Só colunas públicas: telefone, endereço, autores e justificativas nem saem do banco
  async buscarAcompanhamento(pedidoId: string): Promise<ProjecaoAcompanhamento | null> {
    if (!ehUuid(pedidoId)) return null;

    const { rows } = await this.sql.query<{
      id: string;
      numero: number;
      cliente: string;
      status: StatusPedido;
      prazo_preparo_em: Date | null;
      total: string;
    }>(
      `SELECT p.id, p.numero, split_part(p.cliente, ' ', 1) AS cliente, p.status, p.prazo_preparo_em,
              COALESCE((SELECT sum(i.preco_unitario * i.quantidade) FROM itens_pedido i WHERE i.pedido_id = p.id), 0) AS total
         FROM pedidos p
        WHERE p.id = $1`,
      [pedidoId],
    );
    const p = rows[0];
    if (!p) return null;

    const { rows: itens } = await this.sql.query<{ nome: string; quantidade: number }>(
      'SELECT nome_produto AS nome, quantidade FROM itens_pedido WHERE pedido_id = $1 ORDER BY nome_produto',
      [pedidoId],
    );
    // Só as linhas da trilha que mudaram de etapa (alterações de itens não aparecem para o cliente)
    const { rows: etapas } = await this.sql.query<{ status: StatusPedido; em: Date }>(
      `SELECT novo_estado AS status, criado_em AS em
         FROM pedido_historico
        WHERE pedido_id = $1 AND estado_anterior IS DISTINCT FROM novo_estado
        ORDER BY id`,
      [pedidoId],
    );

    return {
      id: p.id,
      numero: p.numero,
      cliente: p.cliente,
      itens,
      total: arredondarMoeda(Number(p.total)),
      status: p.status,
      prazoPreparoEm: isoOuNull(p.prazo_preparo_em),
      linhaDoTempo: etapas.map((e) => ({ status: e.status, em: iso(e.em) })),
    };
  }

  // Cada linha da trilha que muda de etapa marca a ENTRADA numa etapa; a próxima
  // linha do mesmo pedido (LEAD) marca a SAÍDA. A diferença é o tempo naquela coluna.
  async leadTimePorEtapa(): Promise<LeadTimeEtapaReadDto[]> {
    const { rows } = await this.sql.query<{ status: StatusPedido; pedidos: number; media_min: number; maximo_min: number }>(
      `WITH etapas AS (
         SELECT h.pedido_id,
                h.novo_estado AS status,
                h.criado_em AS entrou_em,
                LEAD(h.criado_em) OVER (PARTITION BY h.pedido_id ORDER BY h.id) AS saiu_em
           FROM pedido_historico h
          WHERE h.estado_anterior IS DISTINCT FROM h.novo_estado
       )
       SELECT status,
              count(DISTINCT pedido_id)::int AS pedidos,
              round(avg(extract(epoch FROM saiu_em - entrou_em) / 60)::numeric, 1)::float8 AS media_min,
              round(max(extract(epoch FROM saiu_em - entrou_em) / 60)::numeric, 1)::float8 AS maximo_min
         FROM etapas
        WHERE saiu_em IS NOT NULL
        GROUP BY status
        ORDER BY array_position(ARRAY['RECEBIDO', 'EM_PREPARO', 'PRONTO_PARA_RETIRADA', 'EM_ROTA_DE_ENTREGA'], status)`,
    );
    return rows.map((r) => ({
      status: r.status,
      pedidos: r.pedidos,
      mediaMin: Number(r.media_min),
      maximoMin: Number(r.maximo_min),
    }));
  }
}
