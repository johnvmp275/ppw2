import { Controller, Get, MessageEvent, Param, Sse } from '@nestjs/common';
import { Observable, filter, interval, map, merge } from 'rxjs';
import { RxPublicadorEventos } from '../../../infrastructure/events/rx-publicador-eventos';
import { Publico } from '../../../infrastructure/http/auth/autenticacao.guard';
import { AcompanhamentoPedidoReadDto } from '../dtos/acompanhamento-pedido-read.dto';
import { GetAcompanhamentoPedidoHandler } from '../queries/get-acompanhamento-pedido.handler';
import { GetAcompanhamentoPedidoQuery } from '../queries/get-acompanhamento-pedido.query';

// Tela do CLIENTE final: acompanha o próprio pedido em tempo real. Só leitura (queries).
// O id do pedido é um UUID (impossível de adivinhar), por isso funciona como "link secreto".
@Publico()
@Controller('acompanhamento')
export class AcompanhamentoController {
  constructor(
    private readonly buscarAcompanhamento: GetAcompanhamentoPedidoHandler,
    private readonly eventos: RxPublicadorEventos,
  ) {}

  @Get(':id')
  acompanhar(@Param('id') id: string): Promise<AcompanhamentoPedidoReadDto> {
    return this.buscarAcompanhamento.execute(new GetAcompanhamentoPedidoQuery(id));
  }

  @Sse(':id/eventos')
  stream(@Param('id') id: string): Observable<MessageEvent> {
    return merge(
      this.eventos.eventos$.pipe(
        filter((evento) => evento.pedidoId === id),
        map((evento) => ({ data: { status: evento.status, versao: evento.versao } })),
      ),
      interval(25_000).pipe(map(() => ({ type: 'ping', data: '' }))),
    );
  }
}
