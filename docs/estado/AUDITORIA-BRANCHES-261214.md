# Auditoria das branches fora da `main` — 14/12/2026

> Executada em 14/12/2026 sobre `origin/main` = `52dd7511c`. Objetivo: provar, arquivo por arquivo, que
> nenhuma branch carrega trabalho parcial de agente de IA que tenha ficado para trás. Nenhuma branch foi
> apagada nesta rodada.

## Método

1. `git for-each-ref --no-merged=origin/main refs/remotes/origin` → **117** branches fora da `main`
   (de **2.787** branches remotas; o resto já está contido na `main`).
2. **95** dessas 117 são as de quarentena `arquivo/2026-12-18/*` — já tagueadas e enviadas ao GitHub pelo
   lote de preservação; ficam intocadas por definição (a tag é a prova de preservação).
3. Restaram **22** branches para comparar **byte a byte**. Para cada uma:
   - `git diff --name-only origin/main...<branch>` → arquivos que a branch **introduziu** desde o merge-base;
   - `git diff --quiet origin/main <branch> -- <arquivo>` → o conteúdo desse arquivo **hoje** é idêntico
     ao da `main`? (comparação de conteúdo, não de histórico: squash engana);
   - quando diferiu, leitura do diff linha a linha para decidir se a `main` é **superconjunto** (avançou
     depois) ou se a branch tem trecho exclusivo.
4. Onde a branch tem trecho exclusivo, checagem de PR aberta cobrindo aquele conteúdo.

## Resultado: 22 branches, **0 trabalho perdido**

| Branch                                                       | Arquivos introduzidos | Ainda diferem | Veredito                                                                                           |
| ------------------------------------------------------------ | --------------------- | ------------- | -------------------------------------------------------------------------------------------------- |
| `claude/chore-backlog-altas-releitura-261213-1645`           | 1                     | 0             | incorporada                                                                                        |
| `claude/chore-contexto-regen-261213-1412`                    | 22                    | 0             | incorporada                                                                                        |
| `claude/chore-inventario-remedido-261214-0500`               | 4                     | 0             | incorporada (dados gerados regerados na `main`)                                                    |
| `claude/chore-pendencias-cobertura-migrations-261214-0300`   | 1                     | 0             | incorporada                                                                                        |
| `claude/docs-deploy-verificado-261213-2100`                  | 1                     | 0             | incorporada                                                                                        |
| `claude/docs-oquefalta-261214-0003`                          | 2                     | 2             | PR #1122 (docs, aberta)                                                                            |
| `claude/feat-cron-alert-monitor-261214-0212`                 | 3                     | 3             | PR #1126 (cron, aberta)                                                                            |
| `claude/feat-eventos-plugin-dominio-261214-0032`             | 5                     | 0             | incorporada                                                                                        |
| `claude/feat-triagem-ok-publica-261213-1530`                 | 2                     | 0             | incorporada                                                                                        |
| `claude/feat-webhooks-persistencia-261214-0121`              | 7                     | 7             | PR #1125 (aberta, de outro agente)                                                                 |
| `claude/fix-integridade-isolamento-261214-0123`              | 7                     | 7             | PR #1124 (DDL, aberta)                                                                             |
| `claude/fix-operador-le-propria-triagem-261213-1545`         | 1                     | 0             | incorporada                                                                                        |
| `claude/perf-idx-outbox-entregas-261214-0400`                | 1                     | 0             | incorporada                                                                                        |
| `copilot/feat-eventos-plugin-dominio-261215-0330`            | 5                     | 0             | incorporada                                                                                        |
| `copilot/infra-deploy-edges-eventos-261214-2130`             | 1                     | 1             | PR #1112 (`deploy-functions.yml`, aberta)                                                          |
| `copilot/infra-deploy-eventos-inbox-despachante-261215-0100` | 1                     | 1             | PR #1112 — mesmo conteúdo (nome novo na lista `PADRAO`)                                            |
| `origin/contexto`                                            | 698                   | 698           | **artefato gerado**: `contexto.yml` reescreve esta branch; o próprio workflow manda nunca abrir PR |
| `claude/feat-eventos-compra-emitida-261213-1520`             | 25                    | 3             | superada — `main` é superconjunto                                                                  |
| `claude/feat-rastreabilidade-kpis-261214-0030`               | 2                     | 1             | superada — a `main` tem a implementação **real** do mesmo painel                                   |
| `copilot/feat-rastreabilidade-kpis-261215-0300`              | 2                     | 1             | superada — idem acima                                                                              |
| `copilot/chore-registra-migrations-historicas-261214-2230`   | 1                     | 1             | superada — `main` avançou depois (versão maior do script)                                          |
| `claude/fix-e2e-guard-i18n-skip-link-261213-1744`            | 3                     | 1             | superada — `main` avançou depois                                                                   |

## As 6 superadas, com a prova

### `feat-rastreabilidade-kpis` (claude e copilot) — melhoria **reaproveitada**, não perdida

A branch substituía o componente `FluxoOperacionalPainel` por um painel escrito **dentro** da página, com
etapas e horários fixos no código (`"10:00"`, `"11:30"`, `"14:00"`, `"Agora"`) — um protótipo com dado mock.

A `main` tem o mesmo painel, do mesmo autor, **terminado**: `src/components/rastreabilidade/FluxoOperacionalPainel.tsx`
(99 linhas) lê `useFluxoHoje()` (dado real), tem estado de carregamento, estado de erro, tradução por
`t("rastreabilidadePainel.*")` e embute o `ConsertoRetidosCard`. O arquivo de teste
(`RastreabilidadeKPIs.test.tsx`) já é idêntico à `main`.

Veredito: a intenção da branch (painel de fluxo do dia na tela de rastreabilidade) está entregue, em versão
superior. Trocar pela versão da branch seria **regressão** (mock no lugar de dado real).

### `feat-eventos-compra-emitida` — a `main` tem 3 linhas que a branch não tem

Diff a favor da `main` nos 3 arquivos que ainda diferem: `[functions.eventos-despachante] verify_jwt = false`
no `config.toml`, o índice `outbox_entregas_evento_idx` na migration `20261221090000_INTEG_promo_eventos.sql`
e o `decisao-edges.json` (artefato gerado, regerado depois). A branch é um retrato anterior; a `main` contém
tudo que ela tem, mais esses três itens.

### `chore-registra-migrations-historicas`, `fix-e2e-guard-i18n-skip-link`

Mesma direção: a `main` avançou depois da branch (`aplicar-pendentes.mjs` com mais conteúdo,
`tests/e2e/fixtures/auth.ts` com 12 linhas a mais). Nada exclusivo na branch.

## Branches de quarentena

As 95 `arquivo/2026-12-18/*` não foram tocadas. Elas existem justamente para que nenhum conteúdo saia do
GitHub sem prova; a remoção, quando acontecer, é decisão à parte e depende de a `main` conter o conteúdo
(listado nos lotes de resgate anteriores em `docs/estado/RESGATE-BRANCHES-261202.md` e
`docs/estado/FECHAMENTO-BRANCHES-261205.md`).
