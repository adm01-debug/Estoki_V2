# Fila de merge — resultado (19/12, relogio UTC)

Estado final do que esta pasta registrou quando a fila foi montada. **9 das 15 PRs abertas entraram na
`main`; 6 continuam abertas e dependem do dono** (Regra 8: DDL e workflows).

## Entrou na `main` (squash, 02:00 UTC)

| PR    | Commit      | O que mudou                                                                          |
| ----- | ----------- | ------------------------------------------------------------------------------------ |
| #1029 | `7440b94da` | 3 erros de typecheck em `src/plugins/host/` — era o que deixava **toda** PR vermelha |
| #1031 | `cdc13d8a2` | `abc-analysis` parava de devolver 500 (colunas de preco inexistentes)                |
| #1025 | `00711656c` | 8 alertas de code scanning fora do SLA (W83)                                         |
| #1028 | `782cc2aa8` | `vercel.json` restaurado na branch `contexto`                                        |
| #1017 | `b51ee4933` | allowlist de edges "nao publicadas" zerada                                           |
| #1024 | `ae5fca850` | F197 — previsao de demanda por consumo real                                          |
| #1016 | `35befdf93` | registry de contratos de webhook versionado + ADRs                                   |
| #1030 | `dbd74eeea` | esta fila                                                                            |
| #1032 | `3b54f2b29` | baseline de strings PT/i18n recongelado (de outra sessao)                            |

Verificacao da `main` resultante (`35befdf93`): `tsc -p tsconfig.app.json` e `-p tsconfig.node.json`
**0 erros**; `vitest run` **1099 testes passando**; `vite build` **OK**.

## Continua aberta — depende do dono

| PR    | Escopo                                                           | Por que nao mergeei                                                   |
| ----- | ---------------------------------------------------------------- | --------------------------------------------------------------------- |
| #1003 | `anon` sem TRUNCATE + `pg_default_acl`                           | **DDL** (Regra 8) — ja aplicado em producao, falta o registro no repo |
| #1006 | isolamento de tenant nas duas tabelas de cadastro mestre         | **DDL** (Regra 8) — ja aplicado em producao                           |
| #1015 | baseline com `webhook_events` + 39 versoes no ledger             | **DDL** (Regra 8)                                                     |
| #1018 | `public.products` sai do baseline                                | **DDL** (Regra 8) — mexe no mesmo arquivo da #1015                    |
| #1019 | indices/FKs de producao sem historico no repo                    | **DDL** (Regra 8)                                                     |
| #1026 | `permissions: contents: read` nos 3 workflows                    | **Regra 8** (`.github/workflows/**`)                                  |
| #1033 | `contexto.yml` para de destruir o `vercel.json` da branch gerada | **Regra 8**                                                           |

## Recuperacoes registradas nesta rodada

Cada PR fechada teve o commit original preservado em tag `arquivo/<data>/<branch>` antes da exclusao:

- **#1022 → #1025** (tag `arquivo/20261219-1700/fix-sla-code-scanning-261213-0145`)
- **#1023 → #1026** (tag `arquivo/20261219-1740/ci-permissions-github-token-261213-0205`)
- **#1027 → #1031** (tag `arquivo/20261219-1900/fix-abc-analysis-sem-preco-261213-0215`, arquivo identico
  byte a byte — sha256 `332818c51bfa1472…`)
- **branch `contexto` → #1028** (tag `arquivo/20261219-1800/contexto-4025de0e5`)
- **#1021/#1020**: o SHA `6f2da47` usado antes nos corpos das PRs **nao existe**; o conteudo do typecheck
  entrou de fato na #1029.

## Divida conhecida, sem acao nesta rodada

- `supabase/functions/tests/abc-analysis_test.ts`, `simulation_test.ts` e `webhook-handler_test.ts` sao
  testes de integracao contra `localhost:54321` e **nao sao executados pela CI** (`qa.yml` roda so
  `_shared/` e `contract*.ts`). Estao obsoletos: `abc-analysis_test.ts` afirma `data.summary`/`data.analysis`,
  campos que o payload nunca teve. Decidir entre consertar ou remover e do dono.

## 02:20 UTC — deploy em producao e fila do Actions

- **CD - Deploy Vercel rodou mesmo assim**: o `main` da Vercel foi atualizado (header `last-modified`
  `13 Dec 2026 02:13:31 GMT`) e serve o build de `35befdf93`. Conferido pelo hash do bundle: o
  `index.html` local gerado a partir de `35befdf93` referencia `assets/entry-BftuVQH6.js` e esse arquivo
  responde `200` em `https://estoki-v2.vercel.app/assets/entry-BftuVQH6.js`.
- **Dominio**: `estoki-v2.vercel.app` = 200 (unico que serve o app); `estoki-main.vercel.app` = 404;
  `estoki.lovable.app` = 200 (build fora da `main`).
- **Fila do Actions**: 78 runs enfileirados e parados, nenhum executando. A limpeza anterior cancelou os
  runs "presos", e cada cancel disparou `Notifica falha na main` em cadeia, reenfileirando mais. Nesta
  rodada a fila foi drenada por completo (`queued=0`, `pending=0`, `completed=90`) e um dispatch novo de
  `Tipos Supabase` (`49055138286`) ficou em `queued` sem relogio — sinal de ausencia de runner no lado do
  GitHub (billing/concorrencia), nao de trava do workflow. Nada foi commitado so para reexecutar CI.
- **CI da `main` em `35befdf93` continua sem registro verde**: por isso esta PR vai por squash (abaixo).

## Como esta PR foi entregue

A `main` tem `required_status_checks` nulo e `required_approving_review_count` 0, e a CI esta indisponivel
por falta de runner. O conteudo desta PR e **somente documentacao** e nao altera comportamento; o diff
contra a `main` foi conferido antes do squash.
