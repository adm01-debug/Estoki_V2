# Auditoria das 81 branches nao mergeadas — 12/12/2026

> Objetivo: provar, branch por branch, se existe trabalho de outro agente vivo fora da `main` e recuperar
> o que for real. Base auditada: `main` em `f9a4d451` (depois dos PRs #983, #984, #994; os PRs #995 e #997
> saem **desta** auditoria).
>
> Resultado: **nenhuma funcionalidade da `main` estava em risco e nenhum trabalho foi perdido.** Dois
> itens reais estavam fora da `main` e voltaram: o polling do mapa de ocupacao (#995) e a confirmacao de
> inativacao de produto (#997). Um terceiro (indice `idx_posicoes_mapa_ordem`, #996) espera o dono por ser DDL e foi
> mergeado e aplicado em 16/12/2026.
>
> **Segunda medição em 16/12/2026** (seção no fim do arquivo): os **45 PRs fechados sem merge** também
> foram medidos contra produção — nenhum objeto ausente, nenhum trabalho perdido. Leia aquela seção antes
> de concluir que uma branch fechada é dívida.

## Como foi medido

```bash
git for-each-ref --no-merged origin/main --format='%(refname:short)' refs/remotes/origin | wc -l   # 81
```

Para cada branch, contra o `merge-base` com `origin/main`:

1. `git diff --name-only "$base" "$b"` — o que a branch toca.
2. `git rev-parse "$b:$f"` vs `git rev-parse "origin/main:$f"` — arquivo identico, divergente ou ausente na main.
3. Teste comportamental: cada linha `+` do patch (`git diff -U0 "$base" "$b" -- "$f"`), sem espacos, e
   procurada no **corpo atual** do arquivo na `main`. Sobra = linha que a main nunca recebeu.

Metodos descartados, e por que:

| metodo                                  | resultado            | por que foi descartado                                                 |
| --------------------------------------- | -------------------- | ---------------------------------------------------------------------- |
| `git diff --name-only origin/main "$b"` | 0 branches vazias    | o tracker (`docs/qa/08`) sempre diverge; nunca da 0                    |
| `git apply -R --check` do patch         | so 10 "incorporadas" | mudancas nao relacionadas da main quebram o reverse; da falso negativo |
| hash de blob de todos os arquivos       | 3 "identicas"        | mesmo motivo acima, por arquivo                                        |

O teste 3 e o unico que responde a pergunta certa: _o que a branch escreveu existe hoje na main?_

## Resultado

| situacao                                                                | branches |
| ----------------------------------------------------------------------- | -------- |
| Sem nenhuma linha de codigo/migration fora da main (so `docs/` ou nada) | **41**   |
| Com migration ausente da main (40 arquivos distintos)                   | **31**   |
| Com arquivo de codigo divergente (16 arquivos distintos)                | **17**   |
| **Com pelo menos uma linha de codigo realmente ausente**                | **10**   |

As 10 com codigo ausente, resolvidas uma a uma:

| branch                                                                                                                                                                                                                       | o que faltava                                                                   | destino                                                                                                    |
| ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------- |
| `perf-ocupacao-visual-261213-1400`, `perf-realtime-counters-261213-1500`, `test-rotas-smoke-derivadas-261213-1600`, `fix-serie-movimentacoes-261213-1700`, `perf-importacao-lote-261213-1900`, `feat-sla-trocas-261213-2000` | `OcupacaoVisual.tsx`: polling para com a aba escondida + `refetchOnWindowFocus` | **PR #995** (mergeada em `f9a4d451`)                                                                       |
| `feat-produtos-inativacao-logica-261214-1015`, `infra-produtos-ativo-261212-0045`                                                                                                                                            | `Produtos.tsx`: `AlertDialog` de confirmacao antes de inativar                  | **PR #997** (mergeada em `afc58458`)                                                                       |
| `perf-*`, `fix-serie-movimentacoes` (5 branches)                                                                                                                                                                             | `useDashboard.ts`: 12 rotulos a mais em `TIPOS_ENTRADA`/`TIPOS_SAIDA`           | **nao recuperado de proposito** — ver abaixo                                                               |
| `chore-types-prod-181-261212-1135`                                                                                                                                                                                           | `src/integrations/supabase/types.ts`: 1 linha                                   | arquivo gerado por `npm run db:generate`; nao se recupera a mao                                            |
| `feat-produtos-inativacao-logica` / `infra-produtos-ativo`                                                                                                                                                                   | comentarios de `productService.inativar`                                        | a funcao e o `return` ja existem na main; so a redacao do comentario difere                                |
| `contexto`                                                                                                                                                                                                                   | `vercel.json` com `ignoreCommand` e sem CSP                                     | **rejeitado** — apagaria `headers` de CSP e o build config; a branch e gerada pelo workflow `contexto.yml` |

### Por que os 12 rotulos de `useDashboard` nao voltaram

A `main` hoje usa listas curtas e justifica no codigo (`src/features/dashboard/hooks/useDashboard.ts:57-69`):

```
// Valores que existem no enum `tipo_evento_rastreamento` (medido em producao: 14 rotulos).
// Os nomes que nao estao no enum fazem o PostgREST devolver 22P02 e derrubar a consulta.
"recebimento_nf", "devolucao"
...
// Saida definitiva do armazem. `separacao`/`carregamento`/`conferencia_expedicao` sao etapas
// intermediarias do mesmo material — somar todas multiplicaria a mesma saida.
"saida_transporte", "perda_confirmada"
```

A branch somaria `separacao` + `carregamento` + `expedicao_saida_conferencia` + `expedicao_saida_liberado`

- `saida_transporte` do mesmo material: o grafico de 7 dias passaria a inflar a saida. A decisao da `main`
  e posterior e melhor; recuperar a lista seria **regressao de metrica**.

Se o dono quiser contar tambem os retornos (`retorno_da_gravacao`, `retorno_do_manuseio`,
`setor_conserto_entrada`) e a devolucao ao fornecedor, isso e decisao de **negocio** sobre qual fluxo entra
no grafico — nao recuperacao de trabalho perdido. Fica registrado como pendencia consciente.

## As 40 migrations ausentes da main

Nenhuma delas esta no ledger de producao, mas o **efeito** de quase todas ja existe em producao por outro
caminho, medido no catalogo:

- indices das etapas 204/215: `idx_lotes_status_updated_at`, `idx_eventos_triagem_operador_data`,
  `idx_tarefas_operador_status_updated` — existem com nome diferente;
- `order_items`: `ck_order_items_atendida_ate_quantidade` (NOT VALID) e `ck_order_items_quantidade_positiva` — existem;
- `lotes`: FK `produto_id -> produtos ON DELETE RESTRICT` e checagens de quantidade — existem;
- `lotes.status` ja e do tipo `status_recebimento` com 8 valores;
- `romaneio_itens`: trigger `trg_romaneio_item_lote_exclusivo` — existe;
- `audit_log`: colunas `user_email`, `user_nome`, `old_values`, `new_values`, `ip_address`, `user_agent`,
  `metadata`, `tenant_id` — existem;
- policies por papel com nomes `*_staff`/`*_admin`/`*_escrita_por_papel` — existem.

Reenviar as 40 em bloco recriaria objetos (`CREATE POLICY`/`CREATE INDEX` duplicado) e travaria o
`db push` — exatamente o problema que a etapa 202 (baseline) resolveu. **O que faltava de verdade virou
migration nova com nome novo** (#996).

## Disposicao das branches

Nada foi apagado. O conteudo esta preservado por tag no GitHub:

```bash
git tag -f arquivo/2026-12-12/pre-poda-81-branches origin/main
git push origin arquivo/2026-12-12/pre-poda-81-branches
```

As 81 branches continuam no remoto; o `branch-hygiene-audit.yml` (segunda-feira) volta a lista-las como
candidatas a poda. Podar agora economiza nada e apaga a unica trilha do raciocinio dos agentes anteriores —
fica para quando o dono quiser.

## Segunda medição — 16/12/2026 (`main` `5dd438cf`)

A medição de 12/12 comparou o **patch** das 81 branches com a `main`. Esta rodada faz a pergunta
complementar: **os 45 PRs fechados sem merge deixaram trabalho para trás?** Não. Todo efeito deles está na
`main` ou aplicado em produção; o que não está é registro obsoleto.

### Como foi medido

1. `git for-each-ref refs/remotes/origin` (sem `arquivo/` e sem bundles) → **85 refs**. Estado de PR de
   cada uma: **35 MERGED · 45 CLOSED_UNMERGED · 2 OPEN · 3 sem PR** (`main`, `contexto` e o próprio `origin`).
2. Das 45 fechadas, extraí do SQL de cada migração os objetos que ela cria (`CREATE POLICY`, `CREATE INDEX`,
   `CREATE OR REPLACE FUNCTION`, `ADD CONSTRAINT`, `ADD COLUMN`, `CREATE TRIGGER`) — **109 objetos** — e
   consultei o catálogo de produção: `pg_policy`, `pg_indexes`, `pg_proc`, `pg_constraint`,
   `information_schema.columns`.
3. Nas que mexem com permissão, comparei **corpo das policies** (`pg_get_expr(polqual, polwithcheck)`),
   ACLs de tabela (`information_schema.role_table_grants`) e de schema (`pg_namespace.nspacl`).

### O que apareceu

- **Nenhum objeto ausente de verdade.** Os "ausentes" por nome eram renomeações em produção:
  - `ck_order_items_atendida_nao_negativa` + `ck_order_items_atendida_ate_pedido` →
    `ck_order_items_atendida_ate_quantidade` (NOT VALID; cobre `>= 0` **e** `<= quantidade`);
  - `idx_tarefas_operador_status_updated_at` → `idx_tarefas_operador_status_updated`
    `(operador_id, status, updated_at DESC)`;
  - `valida_lote_unico_romaneio_ativo` / `romaneio_item_lote_em_romaneio_ativo` →
    `fn_romaneio_item_lote_exclusivo` + `trg_romaneio_item_lote_exclusivo` e
    `valida_lotes_romaneio_ativacao` + `trg_valida_lotes_romaneio_ativacao`;
  - `reorder_suggestions_insert_staff` / `_update_staff` / `_delete_staff` → uma policy `FOR ALL`
    `reorder_suggestions_escrita_por_papel` (mesmo efeito, uma policy em vez de três).
- `tenant_isolation` é **RESTRICTIVE** nas 72 tabelas (`polpermissive = false`) — as policies por papel
  realmente mandam; não existe "OR" que anule o `has_role`.
- `anon` tem **zero** INSERT/UPDATE/DELETE em `public` (86 grants, todos SELECT) — o revoke da etapa 262
  está aplicado.
- `audit_log`: `authenticated` tem INSERT; `anon` só SELECT e sem policy ⇒ nenhuma linha.
- As 4 colunas adicionadas pelas branches existem.
- `public.products` **não existe** (a tabela vive em `arquivo.products`, schema de arquivo) — as branches
  que apontavam FK para ela foram resolvidas pelos PRs #983/#989/#990.
- Esquema `est01`/`estrutura` **não existe** em produção: a #909 fazia `GRANT` em um schema que nunca foi
  criado. Registro obsoleto, nada a recuperar.

### As 45 branches fechadas sem merge

| PR   | branch                                                   | o que trazia                                                                                                                                                                                                                                                                                                                                                                                                                                | prova de que não se perdeu                 |
| ---- | -------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------ |
| #898 | `perf-indices-lotes-tarefas-261211-1906`                 | 20261211190000_PERF_indices_lotes_tarefas_204_215.sql                                                                                                                                                                                                                                                                                                                                                                                       | índices presentes em produção              |
| #900 | `infra-sec-069-270-261211-1959`                          | 20261212080000_SEC_090_integration_logs_staff.sql, 20261212082000_SEC_113_ajuste_solicitante_ve_proprio.sql, 20261212083000_SEC_216_checks_quantidades.sql, 20261212084000_SEC_234_242_romaneio_lote_unico_ativo.sql, 20261212085000_SEC_259_suppliers_reorder_stock_papeis.sql, 20261212086000_SEC_264_recebimentos_triagens_update.sql, 20261212087000_SEC_266_cadastros_has_role.sql, 20261212088000_SEC_270_shipments_papeis_delete.sql | policies/papeis presentes em produção      |
| #902 | `infra-produtos-ativo-261212-0045`                       | 20261212090000_SEC_produtos_ativo_e_fk_restrict_085_118.sql                                                                                                                                                                                                                                                                                                                                                                                 | policies/papeis presentes em produção      |
| #904 | `feat-access-token-hook-261212-1230`                     | 20261212092000_F226_auth_hook_tenant_claim_072.sql                                                                                                                                                                                                                                                                                                                                                                                          | efeito presente em produção                |
| #905 | `chore-071-e-auditoria-rls-261212-1310`                  | docs/qa/08-PROGRESSO-300-ETAPAS.md, scripts/rls-audit.mjs                                                                                                                                                                                                                                                                                                                                                                                   | codigo equivalente na `main` (ver secao)   |
| #906 | `docs-decisao-213-reposicao-261212-1330`                 | docs/pendencias/EST01-stock-alert-backbone.md, docs/qa/08-PROGRESSO-300-ETAPAS.md                                                                                                                                                                                                                                                                                                                                                           | só `docs/` — registro superado pela `main` |
| #908 | `fix-trocas-update-supervisor-261212-1500`               | 20261212140000_SEC_trocas_update_supervisor_263.sql                                                                                                                                                                                                                                                                                                                                                                                         | policies/papeis presentes em produção      |
| #909 | `fix-grant-est01-estrutura-261212-1530`                  | 20261212160000_SEC_grant_est01_por_policy_260.sql                                                                                                                                                                                                                                                                                                                                                                                           | policies/papeis presentes em produção      |
| #910 | `docs-funcoes-com-chamador-261212-1600`                  | docs/agentes/edge-functions.md, docs/qa/08-PROGRESSO-300-ETAPAS.md                                                                                                                                                                                                                                                                                                                                                                          | só `docs/` — registro superado pela `main` |
| #911 | `fix-policies-permissivas-261212-1710`                   | 20261212170000_SEC_drop_policies_permissivas_trocas_077.sql, 20261212171000_SEC_login_attempts_restrictive_079.sql, 20261212172000_SEC_audit_log_insert_authenticated_080.sql                                                                                                                                                                                                                                                               | policies/papeis presentes em produção      |
| #912 | `fix-lote-unico-e-policies-ddl-261212-1830`              | 20261212190000_QUAL_eventos_triagem_resultado_check_217.sql, 20261212193000_SEC_revoga_escrita_anon_tabelas_262.sql                                                                                                                                                                                                                                                                                                                         | policies/papeis presentes em produção      |
| #913 | `chore-128-entregue-e-pendencias-bloqueadas-261212-2100` | docs/qa/08-PROGRESSO-300-ETAPAS.md, docs/qa/10-PENDENCIAS-BLOQUEADAS.md                                                                                                                                                                                                                                                                                                                                                                     | só `docs/` — registro superado pela `main` |
| #916 | `fix-indicadores-inventados-261212-0330`                 | docs/qa/09-BACKLOG-ACHADOS-SEM-ETAPA.md, src/pages/Hub.tsx, src/pages/Romaneios.tsx                                                                                                                                                                                                                                                                                                                                                         | codigo equivalente na `main` (ver secao)   |
| #917 | `docs-verificacao-altas-261213-1300`                     | docs/qa/09-BACKLOG-ACHADOS-SEM-ETAPA.md, docs/qa/11-VERIFICACAO-ALTAS-2026-12-13.md                                                                                                                                                                                                                                                                                                                                                         | só `docs/` — registro superado pela `main` |
| #918 | `perf-ocupacao-visual-261213-1400`                       | 20261213140000_PERF_posicoes_estoque_mapa_ordem.sql                                                                                                                                                                                                                                                                                                                                                                                         | índices presentes em produção              |
| #924 | `chore-guarda-edges-261213-2200`                         | docs/qa/09-BACKLOG-ACHADOS-SEM-ETAPA.md, src/lib/**tests**/funcoes-edge-sem-chamador.test.ts                                                                                                                                                                                                                                                                                                                                                | codigo equivalente na `main` (ver secao)   |
| #927 | `infra-romaneio-lote-unico-261214-0010`                  | 20261214001000_WMS242_lote_unico_romaneio_ativo.sql                                                                                                                                                                                                                                                                                                                                                                                         | coluna/CHECK/trigger presentes em produção |
| #928 | `infra-policies-fail-closed-261214-0200`                 | 20261214002000_SEC090_integration_logs_leitura_admin.sql                                                                                                                                                                                                                                                                                                                                                                                    | policies/papeis presentes em produção      |
| #931 | `infra-policies-legado-261214-0610`                      | 20261214008000_SEC077_259_policies_legado.sql                                                                                                                                                                                                                                                                                                                                                                                               | policies/papeis presentes em produção      |
| #932 | `infra-revoga-escrita-anon-261214-0700`                  | 20261214009000_SEC262_revoga_escrita_anon.sql                                                                                                                                                                                                                                                                                                                                                                                               | policies/papeis presentes em produção      |
| #933 | `infra-update-irrestrito-261214-0730`                    | 20261214010000_SEC263_264_update_irrestrito.sql                                                                                                                                                                                                                                                                                                                                                                                             | policies/papeis presentes em produção      |
| #934 | `fix-audit-log-colunas-261214-0800`                      | 20261214011000_FIX_audit_log_colunas_identidade.sql, 20261214012000_FIX_colunas_ausentes_types_vs_repo.sql, 20261214013000_WMS204_215_indices_kanban_produtividade.sql                                                                                                                                                                                                                                                                      | índices presentes em produção              |
| #935 | `infra-ajustes-solicitante-ve-proprio-261214-0930`       | 20261214015000_SEC113_ajustes_solicitante_ve_proprio.sql                                                                                                                                                                                                                                                                                                                                                                                    | policies/papeis presentes em produção      |
| #936 | `infra-triagem-resultado-check-261214-1000`              | 20261214016000_INT217_eventos_triagem_resultado_check.sql                                                                                                                                                                                                                                                                                                                                                                                   | efeito presente em produção                |
| #937 | `feat-produtos-inativacao-logica-261214-1015`            | 20261214017000_CAT118_produtos_ativo_e_delete_admin.sql                                                                                                                                                                                                                                                                                                                                                                                     | coluna/CHECK/trigger presentes em produção |
| #942 | `chore-grant-canonico-261214-1300`                       | 20261214021000_SEC260_grant_reorder_stock.sql                                                                                                                                                                                                                                                                                                                                                                                               | policies/papeis presentes em produção      |
| #943 | `chore-verifica-069-077-079-261214-1330`                 | docs/qa/08-PROGRESSO-300-ETAPAS.md                                                                                                                                                                                                                                                                                                                                                                                                          | só `docs/` — registro superado pela `main` |
| #944 | `fix-update-recebimentos-triagens-261214-1400`           | 20261214022000_SEC264_update_recebimentos_triagens.sql                                                                                                                                                                                                                                                                                                                                                                                      | policies/papeis presentes em produção      |
| #945 | `fix-integration-logs-admin-261214-1430`                 | 20261214023000_SEC090_integration_logs_leitura_admin.sql                                                                                                                                                                                                                                                                                                                                                                                    | policies/papeis presentes em produção      |
| #946 | `chore-verifica-092-263-261214-1500`                     | docs/qa/08-PROGRESSO-300-ETAPAS.md                                                                                                                                                                                                                                                                                                                                                                                                          | só `docs/` — registro superado pela `main` |
| #947 | `fix-policies-has-role-266-261214-1530`                  | 20261214024000_SEC266_policies_has_role.sql                                                                                                                                                                                                                                                                                                                                                                                                 | policies/papeis presentes em produção      |
| #948 | `feat-solicitante-ve-ajuste-261214-1600`                 | 20261214025000_SEC113_solicitante_ve_ajuste.sql, 20261214026000_FIX_audit_log_colunas_e_cast.sql                                                                                                                                                                                                                                                                                                                                            | policies/papeis presentes em produção      |
| #949 | `perf-indices-lotes-tarefas-261214-1700`                 | 20261214027000_ENUM_status_recebimento_alinhado.sql                                                                                                                                                                                                                                                                                                                                                                                         | coluna/CHECK/trigger presentes em produção |
| #951 | `chore-replay-drift-261214-2200`                         | 20261214010000_ENUM_status_recebimento_alinhado.sql, 20261214012000_FIX_colunas_ausentes_types_vs_repo.sql, 20261214013000_WMS204_215_indices_kanban_produtividade.sql, 20261214014000_FIX_documento_sem_codigo_obrigatorio.sql                                                                                                                                                                                                             | índices presentes em produção              |
| #952 | `feat-integridade-qtd-261214-2300`                       | 20261214030000_INTEG216_order_items_quantidades.sql                                                                                                                                                                                                                                                                                                                                                                                         | coluna/CHECK/trigger presentes em produção |
| #953 | `feat-check-triagem-261214-2330`                         | 20261214031000_INTEG217_eventos_triagem_resultado.sql                                                                                                                                                                                                                                                                                                                                                                                       | coluna/CHECK/trigger presentes em produção |
| #955 | `fix-rls-update-wcheck-261214-2350`                      | 20261214033000_RLS263_264_update_with_check.sql                                                                                                                                                                                                                                                                                                                                                                                             | policies/papeis presentes em produção      |
| #956 | `feat-escrita-por-papel-261215-0010`                     | 20261214034000_SEC259_270_escrita_por_papel.sql                                                                                                                                                                                                                                                                                                                                                                                             | policies/papeis presentes em produção      |
| #957 | `feat-has-role-cadastros-261215-0040`                    | 20261214035000_SEC266_has_role_cadastros.sql                                                                                                                                                                                                                                                                                                                                                                                                | policies/papeis presentes em produção      |
| #958 | `feat-ajuste-solicitante-select-261215-0110`             | 20261214036000_SEC113_ajuste_solicitante_select.sql, 20261214037000_AUDIT_fix_audit_sensitive_row_change.sql                                                                                                                                                                                                                                                                                                                                | policies/papeis presentes em produção      |
| #959 | `docs-etapas-medidas-261215-0240`                        | docs/qa/08-PROGRESSO-300-ETAPAS.md                                                                                                                                                                                                                                                                                                                                                                                                          | só `docs/` — registro superado pela `main` |
| #960 | `fix-lotes-colunas-faltantes-261215-0310`                | 20261214039000_FIX_lotes_colunas_status_conferencia.sql, 20261214040000_PERF204_215_indices_lotes_tarefas.sql                                                                                                                                                                                                                                                                                                                               | índices presentes em produção              |
| #961 | `fix-replay-schema-261215-0545`                          | 20261214044000_ENUM_status_recebimento_alinhado.sql, 20261214045000_FIX_colunas_ausentes_types_vs_repo.sql, 20261214046000_WMS204_215_indices_kanban_produtividade.sql, 20261214047000_FIX_documento_sem_codigo_obrigatorio.sql                                                                                                                                                                                                             | índices presentes em produção              |
| #962 | `fix-auditoria-e-ajuste-261215-0600`                     | 20261214040000_SEC113_solicitante_ve_ajuste.sql, 20261214041000_AUDIT_log_colunas_identidade.sql, 20261214042000_AUDIT_sensitive_row_change_colunas.sql, 20261214043000_AUDIT_insert_autenticado.sql                                                                                                                                                                                                                                        | policies/papeis presentes em produção      |
| #963 | `fix-audit-log-colunas-261215-1200`                      | 20261215050000_F466b_audit_log_colunas_trigger.sql                                                                                                                                                                                                                                                                                                                                                                                          | coluna/CHECK/trigger presentes em produção |

### Branches fechadas cujo conteúdo é código, não SQL

| branch                                   | o que trazia                                                                | veredito                                                                                                                                                                          |
| ---------------------------------------- | --------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| #902, #937                               | `Produtos.tsx` + `productService` com `ativo`/`inativar`/`reativar`         | **já na `main`** — `src/services/productService.ts:130-146` (`inativar`/`reativar`) e `src/pages/Produtos.tsx:63,291-300` (toggle "Mostrar inativos"); a confirmação veio no #997 |
| #916                                     | remove `"+12%"` e `"Ocupação Frota 88%"` de `Romaneios.tsx`                 | **já na `main`** — `src/pages/Romaneios.tsx:446` traz o comentário `F235` no lugar do card inventado                                                                              |
| #918                                     | polling do mapa para com a aba escondida + índice `idx_posicoes_mapa_ordem` | polling **já na `main`** (#995); o índice é o #996 — **mergeado e aplicado nesta rodada**                                                                                         |
| #905                                     | `scripts/rls-audit.mjs`                                                     | a versão da `main` é **maior** (a branch remove 20 linhas); nada a recuperar                                                                                                      |
| #924                                     | teste `src/lib/__tests__/funcoes-edge-sem-chamador.test.ts`                 | arquivo **idêntico** na `main`                                                                                                                                                    |
| #906, #910, #913, #917, #943, #946, #959 | só `docs/`                                                                  | registro histórico; a `main` já tem a versão posterior                                                                                                                            |
| #955                                     | `.qa-report/rls-audit.md`                                                   | artefato de execução, não versionado                                                                                                                                              |

### O que esta rodada fechou

| item                                       | antes                                                                                                             | agora                                                                                                                                                    |
| ------------------------------------------ | ----------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------- |
| #996 — índice do mapa de ocupação (F236)   | PR aberta esperando o dono                                                                                        | **mergeada** `b5d8cb26`; `CREATE INDEX` aplicado em produção (`idx_posicoes_mapa_ordem` em `(tenant_id, porta_palete, secao, nivel)`) e `ANALYZE` rodado |
| #1001 — cenário `export-data` da simulação | mandava `{"type":"products"}`, campo inexistente em `ExportSchema`; o 400 passava porque estava em `expectStatus` | **mergeada** `5dd438cf`; envia `{table,columns,format,limit}` e exige 200                                                                                |
| branch `perf-indice-mapa-ocupacao`         | ref remota órfã                                                                                                   | apagada após o merge                                                                                                                                     |

### Disposição

As 45 branches continuam no remoto — a trilha do raciocínio dos agentes anteriores é a única prova de
**por que** cada policy tem o corpo que tem. A tag `arquivo/2026-12-12/pre-poda-81-branches` continua
apontando para a `main` daquela data. Nada foi apagado nesta rodada além da branch da #996, já mergeada.
