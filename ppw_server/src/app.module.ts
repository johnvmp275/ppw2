import { Module } from '@nestjs/common';
import { HttpModule } from './infrastructure/http/http.module';
import { PedidosModule } from './modules/pedidos/pedidos.module';

@Module({
  imports: [HttpModule, PedidosModule],
})
export class AppModule {}
