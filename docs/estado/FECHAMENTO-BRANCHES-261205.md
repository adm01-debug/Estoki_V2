# Fechamento das branches locais — 05/12/2026

Auditoria exaustiva de **todas** as branches locais do clone `~/projetos/Estoki_V2` depois que o remoto
ficou só com `main` (mais `contexto`, `dependabot/*` e as branches das PRs abertas #591/#578/#602).
Método por branch: `git cherry origin/main <branch>` (commits não incorporados) + comparação **byte a byte**
do blob de cada arquivo tocado contra `origin/main:<arquivo>`.

Regra de preservação: nenhuma branch é apagada antes de receber a tag `arquivo/2026-12-05/<branch-com-hifen>`
enviada ao GitHub. Todas as 156 tags do lote estão no remoto (`git ls-remote --tags origin | grep arquivo/2026-12-05`).

## Branches apagadas — trabalho já incorporado à `main`

| Branch | Prova |
| --- | --- |
| `claude/chore-arquiva-batch-import-261205` | blobs idênticos (`refs/edges-arquivadas/**`) |
| `claude/chore-backlog-achados-fechados-261205`, `claude/docs-backlog-achados-261205` | blobs idênticos |
| `claude/chore-progresso-auditoria-261204` | só `docs/qa/08-PROGRESSO-300-ETAPAS.md`, main mais nova |
| `claude/chore-remove-meta-seguranca-261203`, `claude/feat-2fa-login-261203`, `claude/feat-admin-invariantes-261203`, `claude/feat-erro-permissao-recebimento-261203`, `claude/feat-onda-vincula-tarefas-261203`, `claude/feat-recusa-com-justificativa-261203`, `claude/feat-triagem-resultado-tipado-261203`, `claude/chore-remove-passkey-morto-261203`, `claude/chore-vite-sem-segredos-261203`, `claude/fix-ajuste-erro-falso-261203`, `claude/fix-assinatura-url-assinada-261203`, `claude/fix-payment-intent-rate-limit-261203`, `claude/fix-stripe-url-servidor-261203`, `claude/fix-remove-pausar-ciclo-261203`, `claude/fix-estoque-param-posicao-261203` | único conteúdo fora de `docs/qa/08-PROGRESSO-300-ETAPAS.md` está idêntico na main; a linha de progresso é histórico, e a main concentra o estado mais novo |
| `claude/feat-estoque-religar-toolbar-261205` | `EstoqueToolbar.tsx`/`EstoquePage.tsx` idênticos |
| `claude/feat-wms9-fase2-tenant-isolation-221122-1340` | migration idêntica (renumerada pela #517) |
| `claude/fix-668-email-fornecedor-261205` | `useDivergencias.ts` + `alerta-divergencia-fornecedor` idênticos |
| `claude/fix-bucket-backup-261205` | `backup-database` + `V11_bucket_backups` idênticos |
| `claude/fix-cors-sem-estoki-main-261204-1814` | `_shared/cors.ts` + teste idênticos |
| `claude/fix-csv-parser-importacao-261205` | `csv.ts`, teste e `BulkImportDialog` idênticos |
| `claude/chore-libera-slot-edge-261205` | `backup-database` e migration idênticos (versão antiga do handler) |
| `claude/fix-tenant-trigger-orfaos-221122-1320` | único trecho divergente é o parágrafo do item 9 do `PLANO_MELHORIAS_2026.md`, que na branch descreve a fase 2 como **pendente**; a main documenta a fase 2 concluída (PR #173). Main vence |
| `claude/fix-trocas-falha-silenciosa-261203`, `claude/fix-stock-alert-1121-1140`, `claude/fix-stock-alert-ui-261121-1210`, `claude/fix-romaneio-responsavel-261203`, `claude/fix-seed-db-log-senha-261201-0757`, `claude/fix-reports-json-duplo-271128-1400`, `claude/infra-fk-perfis-271129-2355`, `claude/infra-pendencias-ddl-261204`, `copilot/fix-provas-pendentes-261204`, `copilot/fix-motivos-ajuste-261204`, `copilot/perf-indice-profiles-warehouse-261204`, `integracao-261203` | `git cherry` sem commits pendentes ou blobs idênticos |

## Branches mantidas — trabalho **não** incorporado (nada foi descartado)

| Branch | O que carrega | Por que continua aberta |
| --- | --- | --- |
| `claude/chore-vercel-ignore-261205` | `vercel.json` do ignore de deploy da branch `contexto` | PR **#602** aberta (regra 8: config de deploy) |
| `claude/fix-tenant-469-sem-fallback-261205`, `pr578` | migrations F469 `effective_tenant_sem_fallback` + `handle_new_user` e `deploy-functions.yml` | PR **#578** aberta (regra 8: DDL) |
| `claude/infra-deploy-slot-livre-261205`, `pr578` | `deploy-functions.yml` com a reserva de slots antes do push | PR **#591** aberta (regra 8: CI/infra) |
| `claude/feat-idempotencia-purchase-order-261205` | 19 edges + 7 telas anteriores ao envelope/`_shared/http.ts` | `git diff` contra a main **vazio** para os arquivos compartilhados; a versão da main é a mais nova. Mantida só como referência até o fim da auditoria |
| `claude/fix-reorder-check-1121-1011`, `claude/chore-doc01-estado-atual-1121-1042`, `claude/chore-qual02-openapi-1121-1052` | versão **anterior** de `reorder-check` (`onConflict: product_id`, sem `exigirSessaoOuCron`) | a main já tem `onConflict: "tenant_id,product_id"` + guarda de sessão. Reaplicar seria regressão |
| `claude/fix-alert-expiration-261121-1605` | versão **anterior** de `alert-expiration` (sem guarda de sessão, resposta 400 crua) | main já tem `exigirSessaoOuCron` + `semValidacao` |
| `claude/chore-f0-fundacao-261129-0300` | fundação de 29/11: `check-permission`, `batch-import` em `public/openapi.json`, `package.json` sem `qa:migrations`, `.env.example` com `VITE_*` de integração | inclui segredos como `VITE_*` e remove gates de CI já decididos na main; o que sobrou de valor (`check-permission`) foi substituído pelo portal `/admin/api` + `src/contracts/openapi.json` (247 paths gerados por `scripts/gen-openapi.mjs`) |
| `claude/fix-edges-guarda-service-role-271129-2200` | guarda **de sessão** em `_shared/bulk.ts` e `semValidacao`→400 nas edges | a main já endureceu para `exigirAdmin` (guarda de papel, mais forte) |
| `claude/feat-e013-422-envelope-271128-1300`, `claude/feat-registrar-pagamentos-271128-1615`, `claude/feat-seguranca-papeis-261203`, `claude/fix-base-i18n-hardcoded-20261119-2049`, `claude/fix-i18n-scan-acento-20261120-0944`, `claude/fix-prettier-inventario-261204`, `claude/fix-f470-escrita-forjada-261205`, `copilot/perf-indices-duplicados-261205` | versões **anteriores** de `_shared/envelope.ts`/`schemas.ts` (AuditLog tipado), migration `UI_pagamentos_registro`, `UsersPage` com RPC transacional, baseline de i18n, entradas de `aplicar-pendentes.mjs` | todos os arquivos e migrations da branch **já estão na main** nas versões finais; os diffs restantes só reverteriam `corpoValidado`/`exigirAdmin`, renumerariam migrations já aplicadas ou removeriam entradas de pendências já resolvidas |
| `claude/feat-integracao-pendencias-261203-1445`, `claude/fix-e2e-plano200-261203-1445` | onda UX/200 etapas | **todo arquivo exclusivo** (`StepProgress`, `BottomNav`, `PullToRefresh`, `useKeyboardShortcuts`, `useDraft`, `useRecentRoutes`, `ResumoRevisaoConferencia`, testes) existe na main **byte a byte**; os arquivos centrais divergem only por a main ser a versão unificada posterior |
| `claude/feat-rolespage-e-atribuicao-role-221122-1330`, `claude/feat-wms38-dashboard-multi-filial-221122-0902` | tela de cargos e dashboard multi-filial de 22/11 | a main tem `RolesPage` com `ErrorState` (a branch remove o estado de erro) e o dashboard isolado por filial; reaplicar seria regressão |
| `claude/docs-backlog-20261120-1705`, `claude/docs-auto01-261121-1531`, `claude/chore-atualiza-status-pendencias-261121-1701` | snapshots de `docs/pendencias/*` e 51 docs de auditoria de 20/11 | conteúdo **estritamente anterior** ao que a main já carrega (as mesmas linhas aparecem completas na main); nenhuma info exclusiva |
| `claude/fix-f438-refs-pull-261127-0055`, `claude/chore-est01-stock-backbone-211120`, `claude/chore-qual02-openapi-1121-1055` | contagens antigas de `03-ACHADOS`, doc do EST01, `public/openapi.json` de 21/11 | números e specs superados; o openapi da main é gerado (247 paths) e não tem o path `check-permission`, que não existe em `supabase/functions/` |

Resumo: **nenhum** trabalho de outro agente foi apagado com conteúdo exclusivo — as 156 tags
`arquivo/2026-12-05/*` guardam o estado de cada branch no GitHub, e as que carregavam algo que a main não
tem continuam locais e listadas acima.
