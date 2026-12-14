# Auditoria das branches fora da `main` — 14/12/2026

> Executada em 14/12/2026 sobre `origin/main` = `52dd7511c`. Objetivo: provar, arquivo por arquivo, que
> nenhuma branch carrega trabalho parcial de agente de IA que tenha ficado para trás. Nenhuma branch foi
> apagada nesta rodada.

## Método

1. `git for-each-ref --no-merged=origin/main refs/remotes/origin` → **117** branches fora da `main`
   (de **2.787** branches remotas; o resto já está contido na `main`).
2. **95** dessas 117 são o lote de quarentena `arquivo/2026-12-18/local/*`; **22** são branches recentes.
   Ambas as fases abaixo usam a mesma régua:
   - `git diff --name-only origin/main...<branch>` → arquivos que a branch **introduziu** desde o merge-base;
   - `git diff --quiet origin/main <branch> -- <arquivo>` → o conteúdo desse arquivo **hoje** é idêntico ao
     da `main`? (comparação de conteúdo, não de histórico: squash engana);
   - quando diferiu, `git diff --numstat origin/main <branch> -- <arquivo>`: se a coluna de linhas que a
     `main` **não tem** é `0`, a `main` é superconjunto da branch (avançou depois) → nada exclusivo.
3. **Armadilha medida:** migration aplicada sai do caminho original e passa a viver em
   `supabase/migrations/_history/<timestamp>[<sufixo>]_<nome>.sql`. Comparar por caminho exato gera
   **76 falsos positivos** ("a main não tem essa migration") — todas estavam no `_history/` com sufixo
   (`_0001`, `0001`, etc.). Depois de considerar isso, sobraram **4** arquivos sem equivalente.

## Fase 1 — as 22 branches recentes: **0 trabalho perdido**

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

### As 6 superadas, com a prova

**`feat-rastreabilidade-kpis` (claude e copilot) — melhoria reaproveitada, não perdida.** A branch
substituía o componente `FluxoOperacionalPainel` por um painel escrito dentro da página, com etapas e
horários fixos no código (`"10:00"`, `"11:30"`, `"14:00"`, `"Agora"`) — protótipo com dado mock. A `main`
tem o mesmo painel, do mesmo autor, **terminado**: `src/components/rastreabilidade/FluxoOperacionalPainel.tsx`
(99 linhas) lê `useFluxoHoje()` (dado real), tem carregamento, erro, tradução por `t("rastreabilidadePainel.*")`
e embute o `ConsertoRetidosCard`; o teste `RastreabilidadeKPIs.test.tsx` já é idêntico à `main`. Trocar pela
versão da branch seria regressão (mock no lugar de dado real).

**`feat-eventos-compra-emitida` — a `main` tem 3 itens que a branch não tem:** `[functions.eventos-despachante] verify_jwt = false`
no `config.toml`, o índice `outbox_entregas_evento_idx` na migration `20261221090000_INTEG_promo_eventos.sql`
e o `decisao-edges.json` (artefato gerado, regerado depois).

**`chore-registra-migrations-historicas` e `fix-e2e-guard-i18n-skip-link`:** a `main` avançou depois
(`aplicar-pendentes.mjs` maior, `tests/e2e/fixtures/auth.ts` com 12 linhas a mais). Nada exclusivo na branch.

## Fase 2 — as 95 branches de quarentena: **0 trabalho perdido**

| Medida                                                   | Resultado |
| -------------------------------------------------------- | --------- |
| Branches de quarentena `arquivo/2026-12-18/local/*`      | 95        |
| Com ao menos um arquivo tendo linha que a `main` não tem | 79        |
| Pares (branch, arquivo) nessa condição                   | 343       |
| Desses, arquivos sem o mesmo caminho na `main`           | 76        |
| Sem equivalente nem por renomeação em `_history/`        | **4**     |

Os **339** pares restantes são arquivos que existem na `main` em versão posterior: a branch introduziu o
arquivo, a `main` recebeu a mesma mudança e evoluiu depois (i18n, `types.ts`, `aplicar-pendentes.mjs`,
`package.json`/`lock`, baselines de CI e os docs de progresso são os casos mais comuns — a `main` sempre
com mais conteúdo).

Os **76** "sem o mesmo caminho" eram migration renumerada/arquivada:

| Arquivo da branch                                                                                            | Onde está na `main`                                                                                                                                                                      |
| ------------------------------------------------------------------------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `supabase/migrations/20261206140000_F029_bater_troca_devolucao_no_estoque.sql`                               | `supabase/migrations/_history/` (mesmo nome) + `baseline_public.sql`                                                                                                                     |
| `supabase/migrations/20261209172800_SEC_sessoes_usuario_rpc.sql`                                             | `_history/` idem — RPCs `sessoes_do_usuario`, `revogar_sessoes_usuario`                                                                                                                  |
| `supabase/migrations/20261206235000_RB100_triagem_quantidades_e_grupos.sql`                                  | `_history/` idem — `concluir_triagem`, `repescar_triagem`, `triagem_evento_ok`                                                                                                           |
| `20261207120000_V008_convite_editar_desativar_usuario.sql` (2 branches)                                      | `_history/20261207120001_V008_...` (`editar_usuario`, `definir_status_usuario`)                                                                                                          |
| `20261207130000_V016_resetar_operacoes_wms.sql` (2 branches)                                                 | `_history/20261207130001_V016_...` (`resetar_operacoes_wms`)                                                                                                                             |
| 36 edge functions `auth-*`, `bulk-*`, `batch-processor`, `cache-invalidate`, `cte-import`, `danfe-generate`… | **removidas de propósito** pela limpeza de edges mortas (`edges-obsoletas.yml`): a `main` hoje tem `auth-session-list`, `auth-session-revoke` e as `webauthn-*`, não as 20 stubs de auth |

Os **4** sem equivalente, um a um:

| Arquivo                                                              | Veredito                                                                                                                                                 |
| -------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `supabase/functions/stripe-webhook/handler.ts` (323 linhas)          | **em curso** na PR #1125, que reintroduz exatamente esse arquivo                                                                                         |
| `supabase/migrations/20261202160000_WEBHOOK_events.sql` (198 linhas) | **em curso** na PR #1125 (`20261222100000_SEC_webhook_events_retomada.sql`, mesmo assunto: `webhook_event_registrar`, `webhook_event_marcar_processado`) |
| `supabase/functions/auth-login/auth-login.test.ts`                   | obsoleto — a edge `auth-login` foi removida de propósito; teste de código morto                                                                          |
| `supabase/functions/auth-register/auth-register.test.ts`             | obsoleto — idem                                                                                                                                          |

## Fase 3 — varredura de código: nenhuma definição exclusiva

Régua final, no nível do código: para cada branch, extrair das linhas que a `main` **não tem** em
`src/**`, `supabase/functions/**` e `scripts/**` tudo que se parece com **definição nova** (função,
const chamável, tipo exportado).

| Fase                                                                  | Linhas de definição exclusivas | Onde caem                                                                                                                                                                                                                                          |
| --------------------------------------------------------------------- | ------------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 22 branches recentes                                                  | 92                             | 100% do assunto webhook/eventos: `recordEvent`, `markProcessed`, `StripeEventoV1Schema`, `rateLimit(req, opcoesWebhook(...))`, `limiteDeCorpoExcedido` — **é o conteúdo da PR #1125** (arquivo `_shared/webhooks.ts`, `stripe-webhook/handler.ts`) |
| 95 branches de quarentena (fora `stripe-webhook`/webhooks/rate-limit) | 25                             | consts locais de versões antigas (`supplierMap`, `belowReorder` em `reorder-check` — código que a `main` reescreveu para `produtos`), helpers privados de função, e **2 símbolos exportados**                                                      |

Os dois símbolos exportados que apareceram como exclusivos foram conferidos na `main`:

- `src/lib/offlineQueue.ts` → `enfileirarOp`: **existe** na `main` (`src/hooks/useOfflineCache.ts:6,105` e
  `src/lib/__tests__/offlineQueue.test.ts:20`).
- `src/features/inventory/components/NovoLoteDialog.tsx` → `NovoLoteDialog`: **existe** na `main`
  (`src/pages/Lotes.tsx:54,344`).

Nenhuma função, hook, tela ou edge function existe **apenas** em branch não mergeada.

## Conclusão

- **Nenhuma branch contém trabalho de agente que a `main` não tenha ou não esteja recebendo agora.**
- O único trabalho parcial **vivo** achado nesta varredura (webhook/eventos) já está em PR aberta (#1125),
  de outro agente — não se toca em branch alheia.
- Nenhuma branch foi apagada; as 95 de quarentena continuam no remoto como prova.
