import { request } from "@/lib/api";

// Lado COMMAND: cada função expressa uma intenção de negócio e devolve SÓ o id do pedido.
// Para mostrar o estado novo, a tela faz uma query (lib/pedidos/queries.ts) em seguida.

export interface IdDoRecurso {
  id: string;
}

// Corpo de POST /pedidos. O preço não vai: o servidor pega do cadastro de produtos.
export interface LancarPedido {
  cliente: string;
  telefone: string;
  endereco: string;
  observacao: string;
  itens: { produtoId: string; quantidade: number }[];
}

// Corpo de PUT /pedidos/:id: a versão que o usuário está vendo e, se o preparo já começou, a justificativa
export interface AlterarItensPedido extends LancarPedido {
  versao: number;
  justificativa?: string;
}

// Toda ação do fluxo leva o pedido, a versão vista (409 se mudou) e, quando a regra pede, a justificativa
export interface TransicaoPedido {
  pedidoId: string;
  versao: number;
  justificativa?: string;
}

const enviar = (caminho: string, method: "POST" | "PUT", corpo: unknown) =>
  request<IdDoRecurso>(caminho, { method, body: JSON.stringify(corpo) });

const transicao = (acao: string) => ({ pedidoId, versao, justificativa }: TransicaoPedido) =>
  enviar(`/pedidos/${pedidoId}/acoes/${acao}`, "POST", { versao, justificativa });

export const pedidosCommands = {
  lancar: (dados: LancarPedido) => enviar("/pedidos", "POST", dados),
  alterarItens: (pedidoId: string, dados: AlterarItensPedido) => enviar(`/pedidos/${pedidoId}`, "PUT", dados),
  iniciarPreparo: transicao("iniciar-preparo"),
  marcarPronto: transicao("marcar-pronto"),
  devolverAoPreparo: transicao("devolver-ao-preparo"),
  despachar: transicao("despachar"),
  confirmarEntrega: transicao("confirmar-entrega"),
  cancelar: transicao("cancelar"),
};

// O servidor manda o nome da ação em cada botão (acoesDisponiveis); aqui está o command de cada uma.
// Ação sem command conhecido = o front está desatualizado em relação ao servidor.
const COMMAND_DA_ACAO: Record<string, (dados: TransicaoPedido) => Promise<IdDoRecurso>> = {
  INICIAR_PREPARO: pedidosCommands.iniciarPreparo,
  MARCAR_PRONTO: pedidosCommands.marcarPronto,
  DEVOLVER_AO_PREPARO: pedidosCommands.devolverAoPreparo,
  DESPACHAR: pedidosCommands.despachar,
  CONFIRMAR_ENTREGA: pedidosCommands.confirmarEntrega,
  CANCELAR: pedidosCommands.cancelar,
};

export function commandDaAcao(nome: string) {
  const command = COMMAND_DA_ACAO[nome];
  if (!command) throw new Error(`Ação ${nome} não tem command no front. Atualize lib/pedidos/commands.ts`);
  return command;
}
