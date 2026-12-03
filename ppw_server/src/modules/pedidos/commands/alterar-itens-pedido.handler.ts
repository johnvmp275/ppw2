import { PublicadorEventos } from '../../../application/ports/publicador-eventos';
import { UnitOfWork } from '../../../application/ports/unit-of-work';
import { NotFoundError, RegraNegocioError } from '../../../domain/errors/domain.error';
import { PoliticaAlteracaoPedido } from '../../../domain/services/politica-alteracao-pedido';
import { texto } from '../../../domain/shared/normalizar';
import { AlterarItensPedidoCommand } from './alterar-itens-pedido.command';
import { montarItensPedido } from './shared/montar-itens-pedido';
import { garantirVersao, lerVersao } from './shared/versao';

// Invariantes (PoliticaAlteracaoPedido): só atendente/gerente; só em RECEBIDO ou EM_PREPARO;
// em preparo exige justificativa; o que sai do pedido volta ao estoque ou vira perda.
// Retorna só o id do pedido.
export class AlterarItensPedidoHandler {
  private readonly politica = new PoliticaAlteracaoPedido();

  constructor(
    private readonly uow: UnitOfWork,
    private readonly publicador: PublicadorEventos,
  ) {}

  async execute(command: AlterarItensPedidoCommand): Promise<string> {
    if (command.status !== undefined) {
      throw new RegraNegocioError(
        'O status não pode ser alterado por formulário. Use a ação correspondente: POST /pedidos/:id/acoes/:acao',
      );
    }
    const usuario = command.autor;
    const versao = lerVersao(command.versao);
    const justificativa = texto(command.justificativa);

    const pedido = await this.uow.executar(async (repos) => {
      const pedido = await repos.pedidos.findByIdParaAtualizar(command.pedidoId);
      if (!pedido) {
        throw new NotFoundError(`O pedido com o id = ${command.pedidoId} não foi encontrado`);
      }
      garantirVersao(pedido, versao);
      this.politica.validar(pedido, usuario, justificativa);

      const itens = await montarItensPedido(command.itens, repos.produtos, pedido.itens);
      const resultado = this.politica.aplicar(pedido, command, itens, new Date());
      const mov = { pedidoId: pedido.id, autorId: usuario.id, motivo: `Alteração do pedido #${pedido.numero}` };

      const porProduto = <T extends { produtoId: string }>(a: T, b: T) => a.produtoId.localeCompare(b.produtoId);
      for (const r of [...resultado.reservas].sort(porProduto)) {
        await repos.estoque.reservar(r.produtoId, r.quantidade, mov);
      }
      for (const d of [...resultado.devolucoes].sort(porProduto)) {
        await repos.estoque.devolver(d.produtoId, d.quantidade, mov);
      }

      await repos.pedidos.update(pedido);
      await repos.historico.registrar({
        pedidoId: pedido.id,
        acao: 'ALTERAR',
        estadoAnterior: pedido.status,
        novoEstado: pedido.status,
        autorId: usuario.id,
        justificativa: justificativa || null,
        detalhes: resultado.detalhes,
      });
      return pedido;
    });

    this.publicador.publicar({
      tipo: 'PEDIDO_ALTERADO',
      pedidoId: pedido.id,
      numero: pedido.numero,
      status: pedido.status,
      versao: pedido.versao,
      acao: 'ALTERAR',
      ocorridoEm: new Date().toISOString(),
    });
    return pedido.id;
  }
}
