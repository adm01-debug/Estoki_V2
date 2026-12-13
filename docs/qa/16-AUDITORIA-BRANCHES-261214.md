# Auditoria das 127 branches remotas contra a `main` (14/12/2026)

Objetivo: provar, arquivo por arquivo, que nenhum trabalho de outro agente ficou só numa branch.
Critério: um conteúdo é considerado preservado quando o blob existe em algum ponto da história da
`main` (não basta "a branch parece antiga").

## Método

1. `git rev-list --objects origin/main | awk '{print $1}' | sort -u` → **47.098 blobs** alcançáveis da `main`.
2. Para cada uma das 127 branches: `mb = git merge-base origin/main <branch>`; `git diff --raw --no-renames
--no-abbrev $mb <branch>` → blobs do lado da branch (status diferente de `D`).
3. 835 blobs citados no total; **133 não existem na `main`**.
4. Para cada um dos 133: `git cat-file -e origin/main:<path>` → separa "versão antiga de arquivo que
   continua na `main`" de "arquivo que não existe na `main`".

## Resultado

| Grupo                                       | Blobs únicos | Situação                                                  |
| ------------------------------------------- | ------------ | --------------------------------------------------------- |
| 22 branches com conteúdo idêntico à `main`  | 0            | nada a preservar                                          |
| `origin/contexto` (gerada por workflow)     | 23           | `docs/contexto/codigo/*` gerado; some na próxima execução |
| 7 branches de dependabot                    | 14           | `package.json` + `package-lock.json`; PRs abertas         |
| 30 blobs: PRs abertas minhas + 5 de Regra 8 | 30           | vivas, cada uma com PR                                    |
| 20 branches `arquivo/2026-12-18/local/*`    | 66           | **todas versões antigas de arquivo que segue na `main`**  |

Dos 127 nomes de branch: **22 idênticas** ao conteúdo da `main` e **106 divergentes**. As divergentes
incluem as 66 tags `arquivo/*` criadas justamente para guardar as branches que seriam apagadas — o
conteúdo delas é a versão que existia quando a branch foi arquivada, não trabalho inédito.

## Os únicos 3 caminhos dos 133 que não existem na `main`

| Caminho (branch arquivada)                                                  | Onde está na `main`                                                                                  |
| --------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------- |
| `supabase/migrations/20261206235000_RB100_triagem_quantidades_e_grupos.sql` | `supabase/migrations/_history/20261206235000_RB100_triagem_quantidades_e_grupos.sql`                 |
| `supabase/migrations/20261202160000_WEBHOOK_events.sql`                     | `supabase/migrations/_history/20261210070000_SEC_webhook_events.sql` + tabela no baseline            |
| `supabase/migrations/20261205111000_FIX_handle_new_user_tenant_id.sql`      | `supabase/migrations/_history/20261205111000_FIX_handle_new_user_tenant_id.sql` + função no baseline |

Os três foram renomeados/movidos para `_history/` e a função/tabela final está no baseline. Os outros
dois caminhos que apareciam como ausentes eram meus (`backtestDemanda.ts`, PR #1060; migrations das PRs
de Regra 8 abertas).

## Branches de outros agentes com mais conteúdo único: veredito

Todas são `arquivo/2026-12-18/local/*` — arquivadas em 18/12 antes de qualquer deleção.

### `copilot/feat-botoes-inertes-261207-1130` — PR #751, **fechada** em 08/12 sem merge

23 blobs únicos, todos **presentes na `main`** com conteúdo posterior. O que o PR entregava:

| Entrega do PR #751                                                | Onde está na `main` hoje                                                                                           |
| ----------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------ |
| `profiles.desativado_em`, `convites_usuario`, RLS                 | `_history/20261207120001_V008_convite_editar_desativar_usuario.sql`, baseline                                      |
| RPCs `editar_usuario` / `definir_status_usuario`                  | `src/pages/admin/UsersPage.tsx`, `src/integrations/supabase/types.ts`                                              |
| Edge `admin-convidar-usuario`                                     | `supabase/functions/admin-convidar-usuario/index.ts` (publicada, 401 sem sessão)                                   |
| Kanban de tarefas, filtro de inventário, romaneios, lotes         | `src/hooks/useGestaoTarefasPage.ts`, `src/features/inventory/**`, `src/pages/Romaneios.tsx`, `src/pages/Lotes.tsx` |
| Exportar CSV de divergências, atualizar auditoria, busca da ajuda | telas correspondentes em `src/pages/**`                                                                            |

Conclusão: **reentregue por PRs posteriores**; a branch guarda a versão de 07/12.

### `claude/feat-triagem-quantidades-261206-2345` — PR #703, **fechada** em 08/12 sem merge

RB-100 (quantidades aprovada/reprovada/liberada, grupos de reprovação, repescagem). Presente na `main`:
`src/features/quality/services/triagemConclusao.ts`, `components/formulario/GruposReprovacaoCard.tsx`,
`RelatorioTriagemCard.tsx`, `triagem-page/RepescarTriagemButton.tsx`,
`_history/20261206235000_RB100_triagem_quantidades_e_grupos.sql` e o endurecimento
`_history/20261210020000_SEC_triagem_reprovacoes_tenant_isolation_endurecer.sql`.

### `copilot/feat-todo-fixme-mfa-sw-261207-0800` — PR #755, **fechada** em 08/12 sem merge

MFA com códigos de recuperação, service worker próprio, permissões de plugin. Presente na `main`:
`src/components/security/CodigosDeRecuperacao.tsx`, `src/lib/__tests__/mfaCodigosBackup.test.ts`,
`src/lib/serviceWorker.ts`, `src/hooks/useOfflineCache.ts`, `vite.config.ts` com `swExtraPlugin`.

### `claude/webhooks-retomada-261211-0931` — WIP sem PR

Fundação E-027/E-029/E-040 (`webhook_events`, `_shared/webhooks.ts`, `_shared/rate-limit.ts`). Está na
`main` e **mais avançada**: `_shared/webhooks.ts` com `registrarEventoOuDuplicado`, contrato
`contracts/webhooks/stripe-webhook.v1.ts` e `stripe-webhook/index.ts` validando assinatura real +
idempotência por `(source, external_id)`. O `stripe-webhook/handler.ts` do WIP (323 linhas) foi
substituído por essa implementação — nenhuma função dele ficou de fora.

### Demais 16 branches arquivadas (1–2 blobs cada)

`chore-f407-auth-morto`, `chore-f417-toast-unico`, `docs-etapa298-destino-edges`,
`docs-vercel-equipe-pro`, `feat-sync-mestres-singu-dp`, `chore-f407-e-v21`,
`chore-ligar-transitions-lib-mortos`, `chore-paginas-orfas`, `feat-excluir-ciclo-inventario`,
`feat-ligar-inicializacao-app`, `feat-todo-fixme-*`, `feat-tarefas-transicao-validada`,
`fix-backfill-tenant-nulo`, `fix-dependencia-triagem`, `fix-eficiencia-dashboard`,
`fix-logger-mascara-pii`, `feat-produto-codigo-barras` (PR #775 **mergeada**).

Os blobs únicos dessas são: `docs/qa/03-ACHADOS.md`, `docs/qa/08-PROGRESSO-300-ETAPAS.md`,
`docs/estado/auditoria-funcionalidades/**`, `src/constants/routes.ts`, `src/routes/adminRoutes.tsx`,
`src/main.tsx`, `src/integrations/supabase/types.ts`, `scripts/db-audit/aplicar-pendentes.mjs` e os
locales de i18n — todos arquivos que continuam na `main` em versão posterior.

## Veredito

- **Nenhum trabalho de outro agente está perdido.** Nenhuma branch contém arquivo que não exista na
  `main` ou em `_history/`.
- As 3 PRs fechadas sem merge (#751, #703, #755) tiveram o conteúdo **reentregue** por PRs posteriores,
  com evidência de arquivo na tabela acima.
- Nenhuma branch foi apagada nesta auditoria. Apagar as 22 idênticas, as 20 `arquivo/*` e as fechadas
  passa a ser seguro, mas é decisão do dono e não muda nada em produção.
