import { API_URL, ApiError, ERRO_CONEXAO, Produto, ProdutoInput, Usuario, lerErro } from "@/lib/delivery";
import { getUsuarioId } from "@/lib/sessao";

// Todas as chamadas à API Nest passam por aqui.
// Se a resposta não for 2xx, lança um ApiError com a mensagem e o código que o servidor devolveu.
// Os pedidos (CQRS) têm contratos separados: lib/pedidos/queries.ts e lib/pedidos/commands.ts.
export async function request<T>(caminho: string, init?: RequestInit): Promise<T> {
  let response: Response;
  try {
    response = await fetch(`${API_URL}${caminho}`, {
      ...init,
      headers: {
        "Content-Type": "application/json",
        "X-Usuario-Id": getUsuarioId(),
        ...init?.headers,
      },
    });
  } catch {
    throw new ApiError(ERRO_CONEXAO, 0);
  }

  if (!response.ok) throw new ApiError(await lerErro(response), response.status);
  return response.json();
}

export const usuariosApi = {
  listar: () => request<Usuario[]>("/usuarios"),
};

export const produtosApi = {
  listar: () => request<Produto[]>("/produtos"),
  buscar: (id: string) => request<Produto>(`/produtos/${id}`),
  criar: (dados: ProdutoInput) =>
    request<Produto>("/produtos", { method: "POST", body: JSON.stringify(dados) }),
  atualizar: (id: string, dados: ProdutoInput) =>
    request<Produto>(`/produtos/${id}`, { method: "PUT", body: JSON.stringify(dados) }),
  ajustarEstoque: (id: string, delta: number, motivo: string) =>
    request<Produto>(`/produtos/${id}/estoque`, { method: "POST", body: JSON.stringify({ delta, motivo }) }),
  excluir: (id: string) => request<{ message: string }>(`/produtos/${id}`, { method: "DELETE" }),
};
