import { NotFoundError } from '../../../domain/errors/domain.error';
import {
  alteracaoExigeJustificativa,
  bloqueioAlteracao,
} from '../../../domain/services/politica-alteracao-pedido';
import { MaquinaEstadosPedido } from '../../../domain/state-machine/maquina-estados-pedido';
import { estaAtrasado } from '../../../domain/value-objects/situacao-pedido';
import { PedidoDetalheReadDto } from '../dtos/pedido-detalhe-read.dto';
import { GetPedidoByIdQuery } from './get-pedido-by-id.query';
import { PedidoLeituraRepository } from './shared/pedido-leitura.repository';
import { situacaoDe } from './shared/situacao';

// Tela do pedido. Lê a projeção do banco e acrescenta o que o perfil pode fazer.
// Usa só as funções PURAS do domínio (acoesDisponiveis, bloqueioAlteracao): nada aqui lança
// erro de regra de negócio, trava linha ou grava.
export class GetPedidoByIdHandler {
  constructor(
    private readonly leitura: PedidoLeituraRepository,
    private readonly maquina: MaquinaEstadosPedido,
  ) {}

  async execute(query: GetPedidoByIdQuery): Promise<PedidoDetalheReadDto> {
    const linha = await this.leitura.buscarDetalhe(query.pedidoId);
    if (!linha) {
      throw new NotFoundError(`O pedido com o id = ${query.pedidoId} não foi encontrado`);
    }

    const agora = new Date();
    const situacao = situacaoDe({ ...linha, entregadorId: linha.entregador?.id ?? null });
    const bloqueio = bloqueioAlteracao(linha.status, query.leitor);
    return {
      ...linha,
      atrasado: estaAtrasado(situacao, agora),
      acoesDisponiveis: this.maquina.acoesDisponiveis(situacao, query.leitor, agora),
      alteracao: {
        permitida: bloqueio === null,
        bloqueio,
        exigeJustificativa: alteracaoExigeJustificativa(linha.status),
      },
    };
  }
}
