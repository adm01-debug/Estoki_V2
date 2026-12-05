# F — Banco de produção × repositório (camada de dados)

Fonte de produção: snapshot automático do workflow `contexto` (branch `contexto`, commit `dd7dfc7`,
`docs/contexto/supabase/manifest.json` → `gerado_em = 2026-12-05T08:35:57Z`, 0 erros de coleta).
Acesso direto ao banco NÃO foi possível nesta sessão: MCP `supabase-estoki` e o conector da Management API
respondem `401 Invalid access token`; o conector oficial do Supabase não enxerga o projeto `ookjbflsnoefnsixrspc`.
Tudo abaixo é do snapshot de 08:35 UTC — o que foi mergeado depois disso está marcado NAO_VERIFICAVEL.

## Resumo medido

| Métrica | Valor |
|---|---|
| Tabelas `public` | 96 (todas com RLS) |
| Colunas / constraints / índices | 1140 / 373 / 427 |
| Funções / triggers / views (MV) / enums | 62 / 76 / 3 / 21 |
| Policies | 330 |
| Extensões | 9 (`pg_net`, `pg_trgm`, `unaccent` no schema `public` — lint BAIXA) |
| Cron jobs | 7, todos ativos, últimas execuções `succeeded` |
| Buckets storage | 2 (`backups` criado em 05/12) |
| Lints | 72: 63 `policy_auth_fn_not_wrapped` (perf), 6 `rpc_anon_executable`, 3 `extension_in_public`; 0 ALTA |
| Migrations no repo / no ledger | 250 / 155 — 183 arquivos sem linha no ledger |
| Referências do código (`src/` + `supabase/functions/`) a tabela/view/RPC inexistente em produção | **0** (ago/2026 eram 52 edges quebradas) |
| Tabelas `public` sem nenhuma linha (estimativa `pg_class`) | **38 de 96** |

## Itens não concluídos

| ID | Fonte | Item planejado | Camada | Status | Evidência | O que falta | Impacto | Dono? |
|---|---|---|---|---|---|---|---|---|
| DB-01 | `supabase/migrations/20261205110000_SEC_effective_tenant_sem_fallback_F469.sql` (PR #578) | `effective_tenant_id()` sem cair no tenant default | Banco-função | NAO_VERIFICAVEL (pendente de apply às 08:35Z) | produção: `functions/public/effective_tenant_id__*.sql` = `COALESCE(current_tenant_id(), default_tenant_id())` | Aplicar a migration e conferir o corpo | Alto (vazamento entre empresas) | S (DDL) |
| DB-02 | `20261205111000_FIX_handle_new_user_tenant_id.sql` (PR #578) | Cadastro grava `tenant_id` do usuário novo | Banco-função | NAO_VERIFICAVEL (pendente às 08:35Z) | produção: `handle_new_user` sem nenhuma menção a `tenant_id` | Aplicar | Alto | S |
| DB-03 | `20261205170000_F471_delete_produtos_admin.sql` (PR #606) | Policy `produtos_delete_admin` | Banco-RLS | NAO_VERIFICAVEL (ausente às 08:35Z) | produção: `produtos` tem só INSERT/UPDATE/SELECT + `tenant_isolation`; botão excluir produto sem policy de DELETE | Aplicar | Médio | S |
| DB-04 | AGENTS.md "Banco" / `docs/agentes/banco.md` | Ledger reflete o que está aplicado | Banco/Infra | PARCIAL | 183 dos 250 arquivos sem linha no ledger; nos ≥20/11 os objetos CREATE existem (aplicados sem carimbo) | Carimbar no ledger os já aplicados (backfill) para que "pendente" seja mensurável | Médio | S |
| DB-05 | F466 (`09-BACKLOG`) | Tabelas declaradas nas migrations existirem em produção | Banco-tabela | PARCIAL | `inventory_counts`/`inventory_count_items` têm CREATE+policies no repo (`20261202143000_*`) e não existem em produção; nenhum código as usa | Decidir: criar (inventário por contagem) ou arquivar as migrations | Baixo | S |
| DB-06 | regra "policy sem `tenant_id IS NULL`" (etapa 021 / F468) | Isolamento sem escape por NULL | Banco-RLS | PARCIAL | Ainda 2 policies com `tenant_id IS NULL`: `pagamentos.pagamentos_escrita_gestor`, `user_roles.user_roles_tenant_isolation` | Reescrever as 2 policies | Alto | S |
| DB-07 | etapas do plano 300 de RLS por papel | Escrita restrita por papel | Banco-RLS | COM_FALHA | Policies de escrita `WITH CHECK (true)` para `authenticated`: `reorder_suggestions` (ALL), `stock_alerts` (ALL), `suppliers` (ALL), `shipments` (INSERT e UPDATE) | Trocar por `has_role(...)` + tenant | Alto | S |
| DB-08 | lints | Funções RPC sem EXECUTE para `anon` | Segurança | PARCIAL | 6 lints `rpc_anon_executable` em `lints.md` | Revogar EXECUTE de `anon` onde não for público | Médio | S |
| DB-09 | `docs/agentes/banco.md` (padrão de policy) | `auth.uid()` embrulhado em `(select ...)` | Banco-RLS (perf) | NAO_IMPLEMENTADO | 63 lints `policy_auth_fn_not_wrapped` | Migration que reescreve as 63 policies | Baixo | S |
| DB-10 | regra de extensões | Extensões fora de `public` | Banco | NAO_IMPLEMENTADO | `pg_net`, `pg_trgm`, `unaccent` em `public` | Mover para o schema `extensions` | Baixo | S |
| DB-11 | Módulos planejados (ver D1) | Módulos com dado real em produção | Regra-negócio | INICIADO (schema sem uso) | 38 tabelas com 0 linhas, entre elas `receivings`, `receiving_items`, `stock_movements`, `pick_orders`, `putaway_orders`, `shipments`, `purchase_orders`, `suppliers`, `pagamentos`, `eventos_picking`, `comprovantes_entrega`, `stock_alerts`, `agv_devices`, `agv_missions`, `lot_movements`, `regras_ponto_pedido`, `produtividade_operador`, `saved_filters`, `system_settings` | Cada uma: ou o fluxo da UI passa a gravar ali, ou a tabela sai | Alto (sinal de fluxo que nunca rodou) | N |
| DB-12 | tabelas sem consumidor | Toda tabela com consumidor | Banco-tabela | PARCIAL | 9 tabelas sem nenhum `.from()` em `src/` nem `supabase/functions/`: `entity_versions`, `ip_whitelist`, `login_attempts`, `produtividade_operador`, `quality_inspections`, `regras_ponto_pedido`, `saved_filters`, `system_settings`, `tenants` (parte é acessada só por RPC/trigger) | Confirmar por RPC; as sem RPC viram feature incompleta ou lixo | Médio | N |
| DB-13 | AUTO-01 / alertas | Cron "succeeded" = edge respondeu OK | Banco-cron | NAO_VERIFICAVEL | `cron-runs.md` mostra `succeeded` para `net.http_post` (só enfileira); o status HTTP fica em `net._http_response`, fora do snapshot | Ler `net._http_response` (ou `get_automacoes_saude()`) dos 5 jobs que chamam edges | Médio | N |
| DB-14 | Acesso de agentes ao banco | MCP `supabase-estoki` funcionando | Infra | COM_FALHA | 401 `Invalid access token` nesta sessão (05/12) — compatível com rotação do token (SEC-01) sem atualizar o MCP | Atualizar o token do MCP `supabase-estoki` | Alto (agente fica cego em produção) | S |

## Concluídos (medidos no snapshot)
- 0 referências do código a objeto inexistente (tabela, view ou RPC) — antes 52 edges quebradas.
- 96/96 tabelas com RLS; 0 triggers desabilitados; 0 lints ALTA.
- RPCs F670 (`pular_item_picking`, `cancelar_tarefa_picking`, `cancelar_onda_separacao`, `registrar_devolucao`, `inspecionar_recebimento`) existem em produção.
- Cron `relatorios-agendados-enviar` (7º job) ativo — relatórios agendados enviam de verdade.
- `audit_log` sem INSERT para `authenticated` (F467): só `service_role`.
- `feature_flags`: policies legadas removidas (20261202031000 efetivo mesmo sem linha no ledger).

## Contradições
- AGENTS.md diz "215 migrations / ledger 125 / 3 pendentes (20261202030000/031000/032000)". Medido hoje: 250 arquivos, ledger 155; 030000 e 032000 estão no ledger; 031000 sem linha, mas com efeito em produção.
- `ESTADO_ATUAL.md` fala em 6 crons; produção tem 7.
- O snapshot do `contexto` diz 62 funções; o `ESTADO_ATUAL` de 02/12, 85 (contagem diferente: o snapshot pega só as que não vêm de extensão).
