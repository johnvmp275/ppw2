import { Body, Controller, HttpCode, Param, Post, Put } from '@nestjs/common';
import { Usuario } from '../../../domain/entities/usuario.entity';
import { UsuarioAtual } from '../../../infrastructure/http/auth/autenticacao.guard';
import { AlterarItensPedidoCommand, DadosAlteracaoItens } from '../commands/alterar-itens-pedido.command';
import { AlterarItensPedidoHandler } from '../commands/alterar-itens-pedido.handler';
import { CancelarPedidoCommand } from '../commands/cancelar-pedido.command';
import { CancelarPedidoHandler } from '../commands/cancelar-pedido.handler';
import { ConfirmarEntregaCommand } from '../commands/confirmar-entrega.command';
import { ConfirmarEntregaHandler } from '../commands/confirmar-entrega.handler';
import { DespacharPedidoCommand } from '../commands/despachar-pedido.command';
import { DespacharPedidoHandler } from '../commands/despachar-pedido.handler';
import { DevolverAoPreparoCommand } from '../commands/devolver-ao-preparo.command';
import { DevolverAoPreparoHandler } from '../commands/devolver-ao-preparo.handler';
import { IniciarPreparoCommand } from '../commands/iniciar-preparo.command';
import { IniciarPreparoHandler } from '../commands/iniciar-preparo.handler';
import { DadosLancamentoPedido, LancarPedidoCommand } from '../commands/lancar-pedido.command';
import { LancarPedidoHandler } from '../commands/lancar-pedido.handler';
import { MarcarProntoCommand } from '../commands/marcar-pronto.command';
import { MarcarProntoHandler } from '../commands/marcar-pronto.handler';

// Corpo das ações do fluxo: a versão que o usuário viu e, quando a regra pede, a justificativa
interface CorpoTransicao {
  versao: number;
  justificativa?: string;
}

// Resposta de todo command: só o id do recurso afetado. Quem precisa do estado novo
// faz a query correspondente (GET /pedidos/:id ou /pedidos/:id/resumo).
export interface IdDoRecurso {
  id: string;
}

// LADO DE ESCRITA: só POST/PUT. Cada rota expressa uma intenção de negócio e monta o command
// dela. Não há PATCH de status nem DELETE: o status só muda pelas ações abaixo.
@Controller('pedidos')
export class PedidosCommandsController {
  constructor(
    private readonly lancarPedido: LancarPedidoHandler,
    private readonly alterarItens: AlterarItensPedidoHandler,
    private readonly iniciarPreparo: IniciarPreparoHandler,
    private readonly marcarPronto: MarcarProntoHandler,
    private readonly devolverAoPreparo: DevolverAoPreparoHandler,
    private readonly despacharPedido: DespacharPedidoHandler,
    private readonly confirmarEntrega: ConfirmarEntregaHandler,
    private readonly cancelarPedido: CancelarPedidoHandler,
  ) {}

  @Post()
  async lancar(@Body() corpo: DadosLancamentoPedido, @UsuarioAtual() usuario: Usuario): Promise<IdDoRecurso> {
    return { id: await this.lancarPedido.execute(new LancarPedidoCommand(corpo, usuario)) };
  }

  // Adicionais, remoções e dados de entrega. NÃO muda status (se vier "status", 422).
  @Put(':id')
  async alterar(
    @Param('id') id: string,
    @Body() corpo: DadosAlteracaoItens,
    @UsuarioAtual() usuario: Usuario,
  ): Promise<IdDoRecurso> {
    return { id: await this.alterarItens.execute(new AlterarItensPedidoCommand(id, corpo, usuario)) };
  }

  // ---- Ações da máquina de estados: uma rota e um command por intenção ----

  @Post(':id/acoes/iniciar-preparo')
  @HttpCode(200)
  async iniciar(@Param('id') id: string, @Body() corpo: CorpoTransicao, @UsuarioAtual() usuario: Usuario) {
    return this.resposta(await this.iniciarPreparo.execute(new IniciarPreparoCommand(id, corpo.versao, usuario)));
  }

  @Post(':id/acoes/marcar-pronto')
  @HttpCode(200)
  async pronto(@Param('id') id: string, @Body() corpo: CorpoTransicao, @UsuarioAtual() usuario: Usuario) {
    return this.resposta(
      await this.marcarPronto.execute(new MarcarProntoCommand(id, corpo.versao, usuario, corpo.justificativa)),
    );
  }

  @Post(':id/acoes/devolver-ao-preparo')
  @HttpCode(200)
  async devolver(@Param('id') id: string, @Body() corpo: CorpoTransicao, @UsuarioAtual() usuario: Usuario) {
    return this.resposta(
      await this.devolverAoPreparo.execute(
        new DevolverAoPreparoCommand(id, corpo.versao, usuario, corpo.justificativa ?? ''),
      ),
    );
  }

  @Post(':id/acoes/despachar')
  @HttpCode(200)
  async despachar(@Param('id') id: string, @Body() corpo: CorpoTransicao, @UsuarioAtual() usuario: Usuario) {
    return this.resposta(await this.despacharPedido.execute(new DespacharPedidoCommand(id, corpo.versao, usuario)));
  }

  @Post(':id/acoes/confirmar-entrega')
  @HttpCode(200)
  async confirmar(@Param('id') id: string, @Body() corpo: CorpoTransicao, @UsuarioAtual() usuario: Usuario) {
    return this.resposta(
      await this.confirmarEntrega.execute(new ConfirmarEntregaCommand(id, corpo.versao, usuario)),
    );
  }

  @Post(':id/acoes/cancelar')
  @HttpCode(200)
  async cancelar(@Param('id') id: string, @Body() corpo: CorpoTransicao, @UsuarioAtual() usuario: Usuario) {
    return this.resposta(
      await this.cancelarPedido.execute(new CancelarPedidoCommand(id, corpo.versao, usuario, corpo.justificativa ?? '')),
    );
  }

  private resposta(id: string): IdDoRecurso {
    return { id };
  }
}
