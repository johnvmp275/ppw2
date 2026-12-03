import { PublicadorEventos } from '../../../../application/ports/publicador-eventos';
import { UnitOfWork } from '../../../../application/ports/unit-of-work';
import { NotFoundError } from '../../../../domain/errors/domain.error';
import { texto } from '../../../../domain/shared/normalizar';
import { MaquinaEstadosPedido } from '../../../../domain/state-machine/maquina-estados-pedido';
import { TransicaoPedidoCommand } from './transicao-pedido.command';
import { garantirVersao, lerVersao } from './versao';

// Passos comuns a todo command de transição (Template Method). Cada handler concreto só diz
// qual ação da máquina de estados ele executa; a regra da ação (origem, papéis, justificativa,
// guarda e efeitos) continua no domínio, em domain/state-machine/acoes/.
//
// Tudo dentro de UMA transação:
//   1. SELECT ... FOR UPDATE no pedido (ninguém mais mexe nele até o COMMIT)
//   2. confere a versão que o usuário viu (409 se mudou)
//   3. máquina de estados: origem -> permissão -> justificativa -> guarda -> efeitos
//   4. devolve estoque (se for cancelamento)
//   5. UPDATE ... WHERE versao = :versao
//   6. INSERT na trilha de auditoria
// Qualquer erro em qualquer passo = ROLLBACK de tudo. Depois do COMMIT, publica o evento.
//
// Retorna só o id do pedido: quem precisa do estado novo faz uma query (GET /pedidos/:id).
export abstract class TransicaoPedidoHandler<C extends TransicaoPedidoCommand> {
  // Nome da ação na máquina de estados (ex.: 'INICIAR_PREPARO')
  protected abstract readonly acao: string;

  constructor(
    private readonly uow: UnitOfWork,
    private readonly maquina: MaquinaEstadosPedido,
    private readonly publicador: PublicadorEventos,
    private readonly relogio: () => Date = () => new Date(),
  ) {}

  async execute(command: C): Promise<string> {
    const acao = this.maquina.acao(this.acao);
    const versao = lerVersao(command.versao);
    const justificativa = texto(command.justificativa);
    const usuario = command.autor;

    const pedido = await this.uow.executar(async (repos) => {
      const pedido = await repos.pedidos.findByIdParaAtualizar(command.pedidoId);
      if (!pedido) {
        throw new NotFoundError(`O pedido com o id = ${command.pedidoId} não foi encontrado`);
      }
      garantirVersao(pedido, versao);

      const estadoAnterior = pedido.status;
      const resultado = await this.maquina.executar(acao.nome, {
        pedido,
        usuario,
        justificativa,
        agora: this.relogio(),
        consultas: repos.pedidos,
      });

      for (const devolucao of [...resultado.devolucoesEstoque].sort((a, b) => a.produtoId.localeCompare(b.produtoId))) {
        await repos.estoque.devolver(devolucao.produtoId, devolucao.quantidade, {
          pedidoId: pedido.id,
          autorId: usuario.id,
          motivo: `${acao.rotulo} (pedido #${pedido.numero})`,
        });
      }

      await repos.pedidos.update(pedido);
      await repos.historico.registrar({
        pedidoId: pedido.id,
        acao: acao.nome,
        estadoAnterior,
        novoEstado: pedido.status,
        autorId: usuario.id,
        justificativa: justificativa || null,
        detalhes: resultado.detalhes,
      });
      return pedido;
    });

    this.publicador.publicar({
      tipo: 'PEDIDO_TRANSICIONADO',
      pedidoId: pedido.id,
      numero: pedido.numero,
      status: pedido.status,
      versao: pedido.versao,
      acao: acao.nome,
      ocorridoEm: new Date().toISOString(),
    });
    return pedido.id;
  }
}
