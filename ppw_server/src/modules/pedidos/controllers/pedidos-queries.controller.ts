import { Controller, Get, MessageEvent, Param, Query, Sse } from '@nestjs/common';
import { Observable, interval, map, merge } from 'rxjs';
import { Usuario } from '../../../domain/entities/usuario.entity';
import { RxPublicadorEventos } from '../../../infrastructure/events/rx-publicador-eventos';
import { Publico, UsuarioAtual } from '../../../infrastructure/http/auth/autenticacao.guard';
import { HistoricoPedidoReadDto } from '../dtos/historico-pedido-read.dto';
import { LeadTimeEtapaReadDto } from '../dtos/lead-time-etapa-read.dto';
import { PedidoDetalheReadDto } from '../dtos/pedido-detalhe-read.dto';
import { PedidoResumoReadDto } from '../dtos/pedido-resumo-read.dto';
import { TransicaoPedidoReadDto } from '../dtos/transicao-pedido-read.dto';
import { GetHistoricoPedidoHandler } from '../queries/get-historico-pedido.handler';
import { GetHistoricoPedidoQuery } from '../queries/get-historico-pedido.query';
import { GetLeadTimePorEtapaHandler } from '../queries/get-lead-time-por-etapa.handler';
import { GetLeadTimePorEtapaQuery } from '../queries/get-lead-time-por-etapa.query';
import { GetPedidoByIdHandler } from '../queries/get-pedido-by-id.handler';
import { GetPedidoByIdQuery } from '../queries/get-pedido-by-id.query';
import { GetPedidoResumoByIdHandler } from '../queries/get-pedido-resumo-by-id.handler';
import { GetPedidoResumoByIdQuery } from '../queries/get-pedido-resumo-by-id.query';
import { ListPedidosSummaryHandler } from '../queries/list-pedidos-summary.handler';
import { ListPedidosSummaryQuery } from '../queries/list-pedidos-summary.query';
import { ListTransicoesPedidoHandler } from '../queries/list-transicoes-pedido.handler';
import { ListTransicoesPedidoQuery } from '../queries/list-transicoes-pedido.query';

// Mantém a conexão SSE viva atrás de proxies que derrubam conexões ociosas
const HEARTBEAT_MS = 25_000;

// LADO DE LEITURA: só GET. Cada rota monta uma Query e devolve o Read DTO do handler,
// sem presenter e sem entidade no meio. Nenhuma rota daqui altera estado.
@Controller('pedidos')
export class PedidosQueriesController {
  constructor(
    private readonly listarResumos: ListPedidosSummaryHandler,
    private readonly buscarResumo: GetPedidoResumoByIdHandler,
    private readonly buscarDetalhe: GetPedidoByIdHandler,
    private readonly buscarHistorico: GetHistoricoPedidoHandler,
    private readonly calcularLeadTime: GetLeadTimePorEtapaHandler,
    private readonly listarTransicoes: ListTransicoesPedidoHandler,
    private readonly eventos: RxPublicadorEventos,
  ) {}

  // ---- Rotas fixas antes de ":id" (o Express testa as rotas na ordem em que foram declaradas) ----

  // Server-Sent Events: o servidor empurra um aviso a cada mudança. O navegador mantém
  // UMA conexão aberta em vez de perguntar "mudou?" a cada poucos segundos (polling).
  // O evento só diz QUAL pedido mudou; o front faz a query com o próprio perfil.
  @Publico()
  @Sse('eventos')
  stream(): Observable<MessageEvent> {
    return merge(
      this.eventos.eventos$.pipe(map((evento) => ({ data: evento }))),
      interval(HEARTBEAT_MS).pipe(map(() => ({ type: 'ping', data: '' }))),
    );
  }

  @Get('maquina-estados')
  transicoes(): TransicaoPedidoReadDto[] {
    return this.listarTransicoes.execute(new ListTransicoesPedidoQuery());
  }

  @Get('metricas/lead-time')
  leadTime(): Promise<LeadTimeEtapaReadDto[]> {
    return this.calcularLeadTime.execute(new GetLeadTimePorEtapaQuery());
  }

  // ---- Projeções por tela ----

  // Kanban e lista de pedidos
  @Get()
  listar(@UsuarioAtual() usuario: Usuario, @Query('status') status?: string): Promise<PedidoResumoReadDto[]> {
    return this.listarResumos.execute(new ListPedidosSummaryQuery(usuario, status));
  }

  // Tela do pedido (formulário + ações)
  @Get(':id')
  detalhe(@Param('id') id: string, @UsuarioAtual() usuario: Usuario): Promise<PedidoDetalheReadDto> {
    return this.buscarDetalhe.execute(new GetPedidoByIdQuery(id, usuario));
  }

  // Um card do kanban (atualização pontual quando chega um evento SSE)
  @Get(':id/resumo')
  resumo(@Param('id') id: string, @UsuarioAtual() usuario: Usuario): Promise<PedidoResumoReadDto> {
    return this.buscarResumo.execute(new GetPedidoResumoByIdQuery(id, usuario));
  }

  @Get(':id/historico')
  historico(@Param('id') id: string): Promise<HistoricoPedidoReadDto[]> {
    return this.buscarHistorico.execute(new GetHistoricoPedidoQuery(id));
  }
}
