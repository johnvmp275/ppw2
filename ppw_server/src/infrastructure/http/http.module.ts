import { Module } from '@nestjs/common';
import { APP_FILTER, APP_GUARD, APP_PIPE } from '@nestjs/core';
import { UnitOfWork } from '../../application/ports/unit-of-work';
import { AjustarEstoqueUseCase } from '../../application/use-cases/produtos/ajustar-estoque.use-case';
import { CreateProdutoUseCase } from '../../application/use-cases/produtos/create-produto.use-case';
import { DeleteProdutoUseCase } from '../../application/use-cases/produtos/delete-produto.use-case';
import { FindAllProdutosUseCase } from '../../application/use-cases/produtos/find-all-produtos.use-case';
import { FindProdutoByIdUseCase } from '../../application/use-cases/produtos/find-produto-by-id.use-case';
import { UpdateProdutoUseCase } from '../../application/use-cases/produtos/update-produto.use-case';
import { ProdutoRepository } from '../../domain/repositories/produto.repository';
import { DatabaseModule } from '../database/database.module';
import { AutenticacaoGuard } from './auth/autenticacao.guard';
import { ProdutosController } from './controllers/produtos.controller';
import { UsuariosController } from './controllers/usuarios.controller';
import { DomainErrorFilter } from './filters/domain-error.filter';
import { DefaultBodyPipe } from './pipes/default-body.pipe';
import { useCaseProvider } from './use-case.provider';

// Infraestrutura HTTP comum (guard de perfil, filtro de erros) + cadastro de produtos e usuários.
// O módulo de pedidos (CQRS) fica em modules/pedidos/pedidos.module.ts.
@Module({
  imports: [DatabaseModule],
  controllers: [ProdutosController, UsuariosController],
  providers: [
    { provide: APP_FILTER, useClass: DomainErrorFilter },
    { provide: APP_PIPE, useClass: DefaultBodyPipe },
    { provide: APP_GUARD, useClass: AutenticacaoGuard },

    useCaseProvider(FindAllProdutosUseCase, [ProdutoRepository]),
    useCaseProvider(FindProdutoByIdUseCase, [ProdutoRepository]),
    useCaseProvider(CreateProdutoUseCase, [ProdutoRepository]),
    useCaseProvider(UpdateProdutoUseCase, [ProdutoRepository]),
    useCaseProvider(DeleteProdutoUseCase, [ProdutoRepository]),
    useCaseProvider(AjustarEstoqueUseCase, [UnitOfWork]),
  ],
})
export class HttpModule {}
