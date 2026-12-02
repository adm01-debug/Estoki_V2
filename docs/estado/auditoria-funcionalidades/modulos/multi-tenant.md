# Multi-tenant

[← índice](../README.md)

| Implementados | Parciais | Não implementados | Não verificáveis |
| ------------- | -------- | ----------------- | ---------------- |
| 21            | 5        | 0                 | 0                |

Itens extraídos dos documentos do repositório (plano 2026, roadmap, documentação técnica, SOC 2, observabilidade, arquitetura, README, docs de agentes, relatórios de QA antigos, EVIDENCIAS) que **não** estão implementados ponta a ponta no HEAD. Ordem: não implementado, parcial, não verificável.

### M1. Anon não toca tabela multi-tenant

- **Fonte:** `docs/SECURITY.md:88` · **Declarado:** descrito como existente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança media
- **O que falta:**
  - Sem REVOKE declarativo de anon em tenants/tenant_members (garantia continua sendo 'nunca houve GRANT').
  - Grants efetivos em produção para essas duas tabelas continuam NÃO VERIFICADO (fora do escopo desta tarefa).
- **Evidência no HEAD:**
  - supabase/migrations/20260723151620_...sql continua com GRANT só para authenticated/service_role em tenants e tenant_members (sem GRANT para anon) — grep 'GRANT.*anon.*tenant' em migrations: zero resultados
  - Nenhum REVOKE explícito de anon nas tabelas tenants/tenant_members foi adicionado (grep 'REVOKE.*anon' + 'tenants\|tenant_members' nos arquivos que fazem REVOKE: zero match)
  - supabase/migrations/20261127230000_SEC_policies_so_authenticated.sql:1-24 — comentário cita medição real em produção (scripts/diag/probe-db.sh, SEC 8/SEC 9, 26/27-11-2026) com 0 linha visível a anon em tarefas/produtos/clientes/user_roles, e corrige 3 policies que eram executáveis por chave pública

### M2. Base multi-tenant

- **Fonte:** `README.md:27 \| README_PT.md:27` · **Declarado:** descrito como existente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - Sem tela/hook consumidor para administrar tenants/membros (useCurrentTenant/useUserTenants ainda sem consumidor).
  - docs/agentes/regras-dominio.md:66-67 não foi corrigido no mesmo PR, violando a própria regra do AGENTS.md sobre docs desatualizados.
- **Evidência no HEAD:**
  - supabase/migrations/20261122134000_WMS9_fase2_tenant_isolation.sql: adiciona coluna tenant_id (DEFAULT effective_tenant_id()) + índice + policy RESTRICTIVE tenant_isolation em 69 tabelas de negócio (array v_tabelas linha 54, loop :60-88)
  - supabase/migrations/20261122141000_WMS9_fase3_rbac_por_tenant.sql: user_roles ganha tenant_id (:21-23) e has_role() passa a filtrar por tenant (:48-61)
  - supabase/migrations/20261127090000_SEC_tenant_isolation_endurecer.sql: tenant_id vira NOT NULL em todas as colunas e o predicado perde o escape 'is null'

### M3. Hook useCurrentTenant() consumindo tenants via join

- **Fonte:** `docs/agentes/regras-dominio.md:66; docs/estado/EVIDENCIAS.md:69-73` · **Declarado:** descrito como existente · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - Código morto: nenhum componente/página importa useCurrentTenant ou useUserTenants
  - src/hooks/useCurrentTenant.ts:28 usa (row: any)
  - Sem teste do hook
- **Evidência no HEAD:**
  - git diff 1412962 HEAD -- src/hooks/useCurrentTenant.ts: vazio (arquivo inalterado)
  - src/hooks/useCurrentTenant.ts:28 ainda usa (row: any) — viola convenção 'sem any' da skill estoki-v2
  - grep 'useCurrentTenant\|useUserTenants' em src/ e tests/ fora do próprio arquivo: zero resultados

### M4. Hooks cliente useCurrentTenant() / useUserTenants()

- **Fonte:** `docs/PLANO_MELHORIAS_2026.md:20` · **Declarado:** dado como concluído · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - Nenhum componente usa os hooks
  - `any` na linha 28
  - Sem testes
  - Bug de duplicação por policy tenant_members_select_self não tratado (mas hook não é usado em lugar nenhum)
- **Evidência no HEAD:**
  - src/hooks/useCurrentTenant.ts:1-50 — arquivo idêntico em estrutura: useUserTenants (17-42) + useCurrentTenant (44-50)
  - grep 'useCurrentTenant\|useUserTenants' em src/ fora do próprio arquivo: 0 resultados — ainda código morto, nenhum componente consome
  - src/hooks/useCurrentTenant.ts:28 — `row: any` ainda presente

### M5. Multi-tenant (geral) — Fase 1 feita, Fase 2 ausente

- **Fonte:** `docs/ROADMAP.md:23; docs/PLANO_MELHORIAS_2026.md:20` · **Declarado:** planejado · **Hoje (37217c6):** **PARCIAL** · **Em 20/11:** PARCIAL · confiança alta
- **O que falta:**
  - Flag feature.multi_tenant continua false e sem uso em src/
  - Aplicação em produção destas migrations não é verificável estaticamente (apply manual)
  - UI/hooks de tenant seguem sem consumidor real
- **Evidência no HEAD:**
  - supabase/migrations/20261122134000_WMS9_fase2_tenant_isolation.sql:50-92 — ADD COLUMN tenant_id em ~69 tabelas de negócio listadas na linha 54 (produtos, orders, estoque_posicao, etc.), com DEFAULT public.effective_tenant_id(), backfill e CREATE POLICY tenant_isolation RESTRICTIVE
  - supabase/migrations/20261127090000_SEC_tenant_isolation_endurecer.sql:46-95 — torna tenant_id NOT NULL, remove 'tenant_id is null' do predicado, remove policies permissivas 'true' redundantes
  - src/lib/featureFlags.ts:143 — 'feature.multi_tenant': false ainda desligada; nenhum uso da flag em src (grep 'multi_tenant' em src/ só retorna essa linha)
