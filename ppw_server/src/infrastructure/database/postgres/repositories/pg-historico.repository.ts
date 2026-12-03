import { HistoricoRepository, NovoRegistroHistorico } from '../../../../domain/repositories/historico.repository';
import { Sql } from '../database';

// Lado de escrita da trilha: só INSERT. As leituras (trilha de um pedido, lead time)
// ficam no modelo de leitura do módulo de pedidos (PgPedidoLeituraRepository).
export class PgHistoricoRepository implements HistoricoRepository {
  constructor(private readonly sql: Sql) {}

  async registrar(registro: NovoRegistroHistorico): Promise<void> {
    await this.sql.query(
      `INSERT INTO pedido_historico (pedido_id, acao, estado_anterior, novo_estado, autor_id, justificativa, detalhes)
       VALUES ($1, $2, $3, $4, $5, $6, $7)`,
      [
        registro.pedidoId,
        registro.acao,
        registro.estadoAnterior,
        registro.novoEstado,
        registro.autorId,
        registro.justificativa,
        registro.detalhes ? JSON.stringify(registro.detalhes) : null,
      ],
    );
  }
}
