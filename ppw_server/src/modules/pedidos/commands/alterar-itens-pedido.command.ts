import { Usuario } from '../../../domain/entities/usuario.entity';
import { DadosLancamentoPedido, ItemSolicitado } from './lancar-pedido.command';

// Contrato de entrada (o corpo de PUT /pedidos/:id)
export interface DadosAlteracaoItens extends DadosLancamentoPedido {
  versao: number;
  // Obrigatória se o preparo já começou
  justificativa?: string;
  // NÃO é aceito: aparece no contrato só para o handler poder recusar explicitamente (422).
  // Status muda apenas pelos commands de transição (IniciarPreparoCommand, CancelarPedidoCommand...).
  status?: unknown;
}

// Adicionais e remoções num pedido que ainda não ficou pronto (e correção dos dados de entrega).
// O status NÃO muda por aqui.
export class AlterarItensPedidoCommand implements DadosAlteracaoItens {
  readonly cliente: string;
  readonly telefone?: string;
  readonly endereco: string;
  readonly observacao?: string;
  readonly itens: ItemSolicitado[];
  readonly versao: number;
  readonly justificativa?: string;
  readonly status?: unknown;

  constructor(
    readonly pedidoId: string,
    dados: DadosAlteracaoItens,
    readonly autor: Usuario,
  ) {
    this.cliente = dados.cliente;
    this.telefone = dados.telefone;
    this.endereco = dados.endereco;
    this.observacao = dados.observacao;
    this.itens = dados.itens;
    this.versao = dados.versao;
    this.justificativa = dados.justificativa;
    this.status = dados.status;
  }
}
