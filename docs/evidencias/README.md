# Evidências de teste: error boundaries + GlitchTip

Prints da atividade de resiliência (seção 8 do [README](../../README.md)).

| Arquivo | O que mostra |
|---|---|
| `01-painel-testes.png` | Painel `/pedidos/testes` com os disparadores de falha |
| `02-error-tsx-client.png` | `pedidos/error.tsx` depois do cenário 1 ("Falha ao processar formulário no client") |
| `03-error-tsx-server.png` | `pedidos/error.tsx` depois do cenário 2 (queda do banco no Server Component, com `digest`) |
| `04-global-error.png` | `global-error.tsx` depois do cenário 3 (layout raiz) |
| `05-glitchtip-issues.png` | Lista de issues no GlitchTip com os erros capturados |
| `06-glitchtip-stacktrace.png` | Detalhe de um erro: stack trace apontando para o arquivo `.tsx` e a linha |
| `07-glitchtip-metadados.png` | Tags (`environment`, `papel`, `cenario`, `boundary`), usuário e contexto extra |
| `08-glitchtip-server-component.png` | Erro do Server Component capturado no servidor, com stack trace em `servidor/page.tsx` |
