import { request } from "@/lib/api";
import { StatusPedido } from "@/lib/delivery";
import {
  Acompanhamento,
  HistoricoPedido,
  LeadTimeEtapa,
  PedidoDetalhe,
  PedidoResumo,
} from "@/lib/pedidos/read-models";

// Lado QUERY: só GET, só leitura. Nenhuma função daqui muda estado no servidor.
export const pedidosQueries = {
  listarResumos: (status?: StatusPedido) =>
    request<PedidoResumo[]>(status ? `/pedidos?status=${status}` : "/pedidos"),
  buscarResumo: (id: string) => request<PedidoResumo>(`/pedidos/${id}/resumo`),
  buscarDetalhe: (id: string) => request<PedidoDetalhe>(`/pedidos/${id}`),
  historico: (id: string) => request<HistoricoPedido[]>(`/pedidos/${id}/historico`),
  leadTime: () => request<LeadTimeEtapa[]>("/pedidos/metricas/lead-time"),
  acompanhamento: (id: string) => request<Acompanhamento>(`/acompanhamento/${id}`),
};
