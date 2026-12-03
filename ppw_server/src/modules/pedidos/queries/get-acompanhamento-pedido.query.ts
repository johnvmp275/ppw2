// Parâmetros de GET /acompanhamento/:id (rota pública: não há leitor identificado)
export class GetAcompanhamentoPedidoQuery {
  constructor(readonly pedidoId: string) {}
}
