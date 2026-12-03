import { NotFoundError } from '../../../domain/errors/domain.error';
import { estaAtrasado } from '../../../domain/value-objects/situacao-pedido';
import { AcompanhamentoPedidoReadDto } from '../dtos/acompanhamento-pedido-read.dto';
import { GetAcompanhamentoPedidoQuery } from './get-acompanhamento-pedido.query';
import { PedidoLeituraRepository } from './shared/pedido-leitura.repository';
import { situacaoDe } from './shared/situacao';

// Visão do cliente final. O SQL já seleciona só os campos públicos (sem telefone/endereço)
// e monta a linha do tempo a partir da trilha de auditoria.
export class GetAcompanhamentoPedidoHandler {
  constructor(private readonly leitura: PedidoLeituraRepository) {}

  async execute(query: GetAcompanhamentoPedidoQuery): Promise<AcompanhamentoPedidoReadDto> {
    const linha = await this.leitura.buscarAcompanhamento(query.pedidoId);
    if (!linha) {
      throw new NotFoundError(`O pedido com o id = ${query.pedidoId} não foi encontrado`);
    }
    return { ...linha, atrasado: estaAtrasado(situacaoDe({ ...linha, entregadorId: null })) };
  }
}
