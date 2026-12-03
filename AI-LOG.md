# AI-LOG — registro do uso de IA

| | |
|---|---|
| Ferramenta | Claude Code, modelo **Claude Opus 5.5** (Anthropic) |
| Data | 12/11/2026 |
| O que a IA fez | Toda a implementação deste trabalho (servidor, banco, front, testes e documentação) |
| Autoria no git | Commits feitos pela IA têm o autor **`Claude (IA - Anthropic)`**. O commit `Projeto base` é o código que o aluno já tinha |
| Perguntas simuladas | A pedido do aluno, a IA escreveu perguntas **no papel dele**. Todas estão marcadas com 🤖 em [docs/ai-decisions.md](docs/ai-decisions.md) |

Este arquivo registra, em ordem, **o que o aluno realmente pediu** (mensagens reais, copiadas sem edição, exceto
a senha do banco) e o que a IA fez com cada pedido. A análise crítica de cada decisão (desafio → pergunta →
resposta bruta → crítica) está em [docs/ai-decisions.md](docs/ai-decisions.md).

---

## Prompt 1: pedido inicial (real, escrito pelo aluno)

Anexos: o PDF do enunciado ("Terceiro trabalho.pdf") e o "Texto complementar" do professor (FSM, conflitos
assíncronos e audit log).

> faça tudo aqui:  ~/Downloads/ppw2

**O que a IA fez:**
1. Leu o enunciado e identificou o projeto do aluno: **18. Delivery / Cozinha**, com a regra de alta complexidade
   "kan-ban com controle de tempo de preparo (lead time), itens adicionais/remoções e cancelamento durante
   produção" e o desafio "atualizações de status da cozinha em tempo real refletindo para o cliente sem
   polling agressivo".
2. Leu o código existente (`ppw_server` NestJS com banco em arquivo JSON e `ppw_client` Next.js) e encontrou os
   problemas que o enunciado pede para eliminar:
   - `PATCH /pedidos/:id/status` aceitava qualquer status (o `db.json` tinha um pedido que voltou de ENTREGUE para RECEBIDO);
   - `DELETE /pedidos/:id` apagava o pedido e a história junto;
   - `nextNumero()` com `max + 1` (número repetido em vendas simultâneas);
   - nenhuma noção de usuário, permissão, versão ou estoque;
   - a cozinha fazia polling a cada 5 s.
3. Fez um commit do código original no nome do aluno, para separar o que já existia do que a IA fez.
4. Implementou, em commits separados: banco PostgreSQL normalizado, máquina de estados com RBAC e guardas,
   casos de uso transacionais, API e testes, e o front.

## Prompt 2: conexão do laboratório (real)

> veja como é a conexao C:\Users\jovem Aprendiz\Downloads\ppw\ppw_server
>
> a conexao é assim: DATABASE_URL="postgresql://cocao:\*\*\*\*\*@10.102.55.11:5432/postgres?schema=bi3041409"

*(senha omitida neste arquivo)*

**O que a IA fez:** leu o `prisma.service.ts` do projeto `ppw` (Pool do `pg` + adaptador do Prisma com
`schema`). Como este projeto não usa Prisma, criou `separarSchema()`: tira o `?schema=` da URL, roda
`CREATE SCHEMA IF NOT EXISTS` e aplica `SET search_path` em cada conexão do pool. Passou a carregar o `.env`
com `dotenv`. O `.env` com a URL real **não é versionado**; o repositório tem só o `.env.example`.

## Prompt 3: (real)

> indo para faculdade vou testar a conexao, ai vc espera para testar dps, primeiro faça tudo

**O que a IA fez:** não tentou conectar no servidor do laboratório. Validou tudo com o PGlite (PostgreSQL
embutido): 11 testes de domínio, 12 testes e2e e um teste manual no navegador (lançar pedido, iniciar preparo,
cancelar com justificativa, histórico, página do cliente, evento SSE passando pelo proxy do Next).
A conexão com o laboratório foi testada depois, no Prompt 5.

## Prompt 4: transparência sobre o uso de IA (real)

> e preciso que vc simule perguntas (fingindo ser eu) para voce e que o professor saiba que é vc perguntando, além disso o deixe vc como autor nos commits, o professor precisa saber que eu usei ia

**O que a IA fez:**
- Reescreveu a autoria dos commits locais (ainda não enviados) para `Claude (IA - Anthropic)`. O commit do
  código original continua no nome do aluno.
- Escreveu [docs/ai-decisions.md](docs/ai-decisions.md) com 8 decisões no formato do enunciado. As perguntas são
  **simuladas pela IA** e marcadas com 🤖. A "resposta bruta" é a primeira resposta que a IA daria àquela
  pergunta isolada. A crítica explica o que estava errado e aponta o teste que comprova a correção.
- Separou, no fim daquele arquivo, os **erros reais** que a IA cometeu nesta sessão (pegos por testes ou pela
  execução).

## Prompt 5: teste no banco do laboratório (real)

> pode colocar a mão na massa, estou na instituição que libera a conexão com o banco

**O que a IA fez:**
1. Conectou no PostgreSQL do laboratório (versão 18.3) e conferiu, **antes de criar qualquer coisa**, que o
   schema `bi3041409` existia e estava vazio.
2. Subiu a API: as migrações criaram as 8 tabelas e a função do trigger dentro de `bi3041409`, e nada foi criado
   em `public`.
3. Pegou um erro próprio pelo log (aviso de depreciação do `pg`; ver erro nº 8 em `docs/ai-decisions.md`) e
   corrigiu.
4. Fez os testes e2e aceitarem `TEST_DATABASE_URL` e os rodou no servidor real, num schema descartável
   `bi3041409_teste` (apagado no fim): **12/12 passando** com transações concorrendo de verdade.
5. Testou o front ligado ao banco real: lançou o pedido #1 ("Cliente Teste Lab") pelo PDV e conferiu no banco o
   pedido, o histórico (autor Gabi, `CRIAR`) e a baixa de estoque (refrigerante 24 → 23).
   **Esse pedido de teste continua no schema `bi3041409`.**

## Prompt 6: tirar o docker-compose da raiz (real, 27/11/2026)

> remova o dockecomposer da raiz e dexie ele rodar cada um singularmente

**O que a IA fez:** apagou o `docker-compose.yml` da raiz (só subia um PostgreSQL opcional) e tirou as menções a
ele do README e de dois comentários. API e front continuaram rodando separados com `npm`.

## Prompt 7: um docker-compose em cada projeto (real)

> adicioneo dockecomposer em cada um singularmente [...] Depois me de o codigfo para rodar o docker ocmposer e salve ele no readme.md

**O que a IA fez:** criou `Dockerfile`, `.dockerignore` e `docker-compose.yml` em `ppw_server` (API + PostgreSQL)
e em `ppw_client` (Next em modo produção). O endereço da API no `next.config.ts` passou a vir de `API_URL`,
porque dentro do container `localhost` é o próprio container. Subiu os dois e conferiu a API, a página e o proxy
`/api`. Os comandos ficaram no README, seção 1.

## Prompt 8: atividade de resiliência com GlitchTip (real)

> pode implementar tudo, depois me de um prompt para eu passar pro claude do chrome mexer no GlitchTip, a DSN e os prints pra mim baixar

(O enunciado da atividade foi colado na mensagem anterior.)

**O que a IA fez:**
1. Criou `infra/glitchtip/docker-compose.yml` (PostgreSQL, Redis, Web, Worker, Migrate). Colocou o web na 8090,
   porque a 8000 é a API, a 3000 é o Next e a 8080 já estava ocupada no computador do aluno. Fixou a imagem na
   6.2.6, porque a 7.0 juntou web e worker num processo só e o enunciado pede os dois separados.
2. Instalou `@sentry/nextjs` e criou `instrumentation-client.ts`, `instrumentation.ts` (com `onRequestError`),
   `sentry.server.config.ts` e `sentry.edge.config.ts`. Também envolveu o `next.config.ts` com `withSentryConfig`.
3. Criou `app/pedidos/error.tsx`, `app/global-error.tsx` e o painel `/pedidos/testes` com 4 disparadores:
   erro de renderização no client, Server Component com o banco fora do ar, Server Action e layout raiz.
4. Testou de ponta a ponta numa conta temporária do GlitchTip, depois apagada com `down -v`, para o aluno criar a
   dele. Rodou os 4 cenários em `development` e em `production`, inclusive o `reset()`. Conferiu no banco do
   GlitchTip o ambiente, as tags, o usuário e o contexto. Com o upload de source maps, o stack trace de produção
   apontou para `PainelFalhas.tsx:56` e `servidor/page.tsx:19`.
5. Erros próprios pegos nos testes:
   - O SDK v11 tirou `withSentryConfig` do pacote principal (agora é `@sentry/nextjs/config`) e a opção
     `sendDefaultPii`. O TypeScript acusou os dois.
   - A primeira simulação de queda usava a porta 1, que o `fetch` do Node bloqueia ("bad port"). A causa no
     GlitchTip não seria `ECONNREFUSED`, por isso a simulação passou para a porta 59999.
   - A tag `cenario` ficava grudada no escopo do navegador e aparecia no erro seguinte. Agora ela é limpa depois
     de cada envio (`src/lib/monitoramento.ts`).

## Prompt 9: refatoração CQRS do módulo principal (real, 03/12/2026)

O aluno colou o enunciado da atividade (separar Commands e Queries no módulo principal, eliminar os serviços
genéricos, desacoplar o modelo de escrita do de leitura e fazer o Next.js consumir contratos separados).

**O que a IA fez** (branch `refactor/cqrs`; detalhes no README, seção 9):
1. Criou `ppw_server/src/modules/pedidos/` com `commands/`, `queries/`, `dtos/`, `controllers/` e `infra/`.
   A rota genérica `/acoes/:acao` virou 6 commands com nome de intenção (`IniciarPreparoCommand`,
   `CancelarPedidoCommand`...), com os passos comuns num `TransicaoPedidoHandler` (Template Method).
2. Commands passaram a devolver só `{ id }`. Queries usam um repositório de leitura próprio, só com `SELECT`,
   que devolve projeções por tela (resumo do kanban, detalhe, histórico, acompanhamento, lead time).
3. Para os botões de ação não exigirem a entidade inteira, a máquina de estados passou a aceitar uma
   `SituacaoPedido` (status, entregador, prazo). Assim a regra continua só no domínio.
4. Removeu os 7 casos de uso antigos de pedidos, o `PedidoPresenter`, os controllers antigos e os métodos de
   leitura dos repositórios de escrita. No front, trocou `pedidosApi` por `lib/pedidos/queries.ts` e
   `lib/pedidos/commands.ts`, e tirou a regra `STATUS_EDITAVEIS` duplicada.
5. Testes: os 12 e2e foram adaptados (command → query) e entraram 2 novos (queries sem efeito colateral e
   formato das projeções), mais 1 teste de domínio. Resultado no PGlite: 12/12 domínio e 14/14 e2e. Não foi
   rodado no PostgreSQL do laboratório.
6. Cuidado que apareceu na refatoração: como o command não devolve mais o pedido, a tela do pedido podia receber
   o evento SSE da própria mudança antes de reler e avisar "atualizado por outra pessoa". A tela agora ignora o
   evento enquanto ela mesma está enviando ou relendo.

---

## Resumo das refatorações

| Antes (código base) | Depois |
|---|---|
| `PATCH /status` com qualquer valor | `POST /pedidos/:id/acoes/:acao` + máquina de estados (6 ações, uma classe cada) |
| Sem usuários | 4 papéis, RBAC por estado, perfil no header com papel lido do banco |
| `DELETE /pedidos/:id` | Ação `CANCELAR` com justificativa e rollback parcial de estoque |
| `historico: [{status, data}]` dentro do JSON | Tabela `pedido_historico` append-only com autor, justificativa e detalhes, gravada na mesma transação |
| Arquivo JSON reescrito a cada operação | PostgreSQL com FK, CHECK, UNIQUE, SEQUENCE, trigger e migrações |
| Sem controle de concorrência | `FOR UPDATE` + versão (409) + `UPDATE` atômico de estoque + ordem fixa de locks |
| Polling de 5 s | Server-Sent Events, publicados só após o commit |
| Sem prazo | SLA por pedido, guarda de atraso e lead time por etapa (`LEAD()`) |
| 2 testes unitários em memória | 12 testes de domínio + 14 e2e em PostgreSQL real (PGlite) |
| Casos de uso que devolviam a entidade inteira para todas as telas | CQRS: commands por intenção que devolvem só o id, queries com projeções por tela |

## O que o aluno precisa revisar antes da defesa
- [x] Testar com a `DATABASE_URL` do laboratório (feito no Prompt 5).
- [ ] Ler `docs/ai-decisions.md` e preencher os campos "Comentário do aluno".
- [ ] Conseguir explicar sem ajuda o fluxo da seção "Fluxo de uma requisição" do README e mudar ao vivo um
      dos parâmetros da tabela "Parâmetros fáceis de alterar".
- [ ] GlitchTip: criar a conta, colar a DSN no `ppw_client/.env.local` e salvar os prints em `docs/evidencias/`
      (README, seção 8).
