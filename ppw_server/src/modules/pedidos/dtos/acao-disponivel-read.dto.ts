import { StatusPedido } from '../../../domain/value-objects/status-pedido';

// Um botão que o perfil que fez a requisição pode apertar agora. Quem decide a lista é a
// máquina de estados; o front só desenha.
export interface AcaoDisponivelReadDto {
  nome: string;
  rotulo: string;
  destino: StatusPedido;
  exigeJustificativa: boolean;
}
