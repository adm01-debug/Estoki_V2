# RLS Audit

- Tabelas ativas em `public`: **106**
- Sem RLS habilitado: **0**
- Sem policy: **1**
- Com RLS e sem isolamento por tenant: **1** (76 em `v_tabelas`, 39 exceções declaradas)
- Policies sem cláusula `TO`: **69** (baseline 69)
- Policies de escrita sem `WITH CHECK`: **17** (baseline 17)

## ❌ Tabelas sem `CREATE POLICY`

- `public.contratos_produzidos`

## ❌ Tabelas com RLS e sem isolamento por tenant

Entre na lista `v_tabelas` de `supabase/migrations/20261122134000_WMS9_fase2_tenant_isolation.sql` ou nas exceções de `scripts/rls-audit.mjs`:
- `public.contratos_produzidos`

## ⚠️ Dívida declarada: sem isolamento por tenant, não reprova

- `public.produtos_sync_estado` — PENDENTE — estado de sync do catálogo, 1 linha por integração (20261126130000)
- `public.system_settings` — PENDENTE — configuração global, decidir se é por tenant (20261123080000)
- `public.convites_usuario` — PENDENTE — convite de acesso ao tenant, sem `tenant_id` na tabela; isolar exige coluna + policy nova
- `public.feature_flags` — PENDENTE — flag global de plataforma, mesmo caso de system_settings
