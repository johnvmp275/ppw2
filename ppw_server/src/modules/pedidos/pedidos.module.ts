import { Module } from '@nestjs/common';
import { PublicadorEventos } from '../../application/ports/publicador-eventos';
import { UnitOfWork } from '../../application/ports/unit-of-work';
import { MaquinaEstadosPedido, criarMaquinaEstadosPedido } from '../../domain/state-machine/maquina-estados-pedido';
import { Database } from '../../infrastructure/database/postgres/database';
import { RxPublicadorEventos } from '../../infrastructure/events/rx-publicador-eventos';
import { useCaseProvider } from '../../infrastructure/http/use-case.provider';
import { AlterarItensPedidoHandler } from './commands/alterar-itens-pedido.handler';
import { CancelarPedidoHandler } from './commands/cancelar-pedido.handler';
import { ConfirmarEntregaHandler } from './commands/confirmar-entrega.handler';
import { DespacharPedidoHandler } from './commands/despachar-pedido.handler';
import { DevolverAoPreparoHandler } from './commands/devolver-ao-preparo.handler';
import { IniciarPreparoHandler } from './commands/iniciar-preparo.handler';
import { LancarPedidoHandler } from './commands/lancar-pedido.handler';
import { MarcarProntoHandler } from './commands/marcar-pronto.handler';
import { AcompanhamentoController } from './controllers/acompanhamento.controller';
import { PedidosCommandsController } from './controllers/pedidos-commands.controller';
import { PedidosQueriesController } from './controllers/pedidos-queries.controller';
import { PgPedidoLeituraRepository } from './infra/pg-pedido-leitura.repository';
import { GetAcompanhamentoPedidoHandler } from './queries/get-acompanhamento-pedido.handler';
import { GetHistoricoPedidoHandler } from './queries/get-historico-pedido.handler';
import { GetLeadTimePorEtapaHandler } from './queries/get-lead-time-por-etapa.handler';
import { GetPedidoByIdHandler } from './queries/get-pedido-by-id.handler';
import { GetPedidoResumoByIdHandler } from './queries/get-pedido-resumo-by-id.handler';
import { ListPedidosSummaryHandler } from './queries/list-pedidos-summary.handler';
import { ListTransicoesPedidoHandler } from './queries/list-transicoes-pedido.handler';
import { PedidoLeituraRepository } from './queries/shared/pedido-leitura.repository';

// Dependências de cada command handler: transação (UnitOfWork) e aviso pós-commit (Observer)
const ESCRITA = [UnitOfWork, PublicadorEventos];
const TRANSICAO = [UnitOfWork, MaquinaEstadosPedido, PublicadorEventos];
// Dependências de cada query handler: só o modelo de leitura (e a máquina, para listar ações)
const LEITURA = [PedidoLeituraRepository, MaquinaEstadosPedido];

// Módulo de pedidos organizado por CQRS. Os dois lados não compartilham repositório:
//  - commands -> UnitOfWork -> PedidoRepository/HistoricoRepository (entidade Pedido, FOR UPDATE, versão)
//  - queries  -> PedidoLeituraRepository (SELECT moldado para cada tela, sem entidade)
@Module({
  controllers: [PedidosQueriesController, PedidosCommandsController, AcompanhamentoController],
  providers: [
    // Observer: uma instância só, usada para publicar (commands) e assinar (SSE)
    RxPublicadorEventos,
    { provide: PublicadorEventos, useExisting: RxPublicadorEventos },
    { provide: MaquinaEstadosPedido, useFactory: criarMaquinaEstadosPedido },
    {
      provide: PedidoLeituraRepository,
      useFactory: (db: Database) => new PgPedidoLeituraRepository(db),
      inject: [Database],
    },

    // ---- Commands (escrita) ----
    useCaseProvider(LancarPedidoHandler, ESCRITA),
    useCaseProvider(AlterarItensPedidoHandler, ESCRITA),
    useCaseProvider(IniciarPreparoHandler, TRANSICAO),
    useCaseProvider(MarcarProntoHandler, TRANSICAO),
    useCaseProvider(DevolverAoPreparoHandler, TRANSICAO),
    useCaseProvider(DespacharPedidoHandler, TRANSICAO),
    useCaseProvider(ConfirmarEntregaHandler, TRANSICAO),
    useCaseProvider(CancelarPedidoHandler, TRANSICAO),

    // ---- Queries (leitura) ----
    useCaseProvider(ListPedidosSummaryHandler, LEITURA),
    useCaseProvider(GetPedidoResumoByIdHandler, LEITURA),
    useCaseProvider(GetPedidoByIdHandler, LEITURA),
    useCaseProvider(GetHistoricoPedidoHandler, [PedidoLeituraRepository]),
    useCaseProvider(GetAcompanhamentoPedidoHandler, [PedidoLeituraRepository]),
    useCaseProvider(GetLeadTimePorEtapaHandler, [PedidoLeituraRepository]),
    useCaseProvider(ListTransicoesPedidoHandler, [MaquinaEstadosPedido]),
  ],
})
export class PedidosModule {}
