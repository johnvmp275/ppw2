import { Usuario } from '../../../../domain/entities/usuario.entity';
import { MaquinaEstadosPedido } from '../../../../domain/state-machine/maquina-estados-pedido';
import { estaAtrasado } from '../../../../domain/value-objects/situacao-pedido';
import { PedidoResumoReadDto } from '../../dtos/pedido-resumo-read.dto';
import { ProjecaoPedidoResumo } from './pedido-leitura.repository';
import { situacaoDe } from './situacao';

// Completa a linha do banco com o que depende de quem lê (ações) e de quando lê (atraso)
export function projetarResumo(
  linha: ProjecaoPedidoResumo,
  leitor: Usuario,
  maquina: MaquinaEstadosPedido,
  agora: Date,
): PedidoResumoReadDto {
  const { entregadorId: _entregadorId, ...resumo } = linha;
  const situacao = situacaoDe(linha);
  return {
    ...resumo,
    atrasado: estaAtrasado(situacao, agora),
    acoesDisponiveis: maquina.acoesDisponiveis(situacao, leitor, agora),
  };
}
