import { Usuario } from '../../../domain/entities/usuario.entity';

// Item como o PDV envia: só o produto e a quantidade. Preço, nome e tempo de preparo
// vêm do cadastro de produtos no servidor, nunca do cliente.
export interface ItemSolicitado {
  produtoId: string;
  quantidade: number;
}

// Contrato de entrada (o corpo de POST /pedidos)
export interface DadosLancamentoPedido {
  cliente: string;
  telefone?: string;
  endereco: string;
  observacao?: string;
  itens: ItemSolicitado[];
}

// O atendente lança um pedido novo no PDV. Ele entra na cozinha como RECEBIDO.
// Os campos são copiados um a um: o que vier a mais no corpo (ex.: "status", "total") é ignorado.
export class LancarPedidoCommand implements DadosLancamentoPedido {
  readonly cliente: string;
  readonly telefone?: string;
  readonly endereco: string;
  readonly observacao?: string;
  readonly itens: ItemSolicitado[];

  constructor(
    dados: DadosLancamentoPedido,
    readonly autor: Usuario,
  ) {
    this.cliente = dados.cliente;
    this.telefone = dados.telefone;
    this.endereco = dados.endereco;
    this.observacao = dados.observacao;
    this.itens = dados.itens;
  }
}
