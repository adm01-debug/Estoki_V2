# RLS Audit

- Tabelas ativas em `public`: **107**
- Sem RLS habilitado: **0**
- Sem policy: **0**
- Com RLS e sem isolamento por tenant: **1** (76 em `v_tabelas`, 40 exceções declaradas)
- Policies sem cláusula `TO`: **70** (baseline 69)
- Policies de escrita sem `WITH CHECK`: **17** (baseline 17)
- Funções `SECURITY DEFINER` sem `SET search_path`: **0** (baseline —)

## ❌ Tabelas com RLS e sem isolamento por tenant

Entre na lista `v_tabelas` de `supabase/migrations/20261122134000_WMS9_fase2_tenant_isolation.sql` ou nas exceções de `scripts/rls-audit.mjs`:
- `public.historico_reposicao`

## ⚠️ Dívida declarada: sem isolamento por tenant, não reprova

- `public.produtos_sync_estado` — PENDENTE — estado de sync do catálogo, 1 linha por integração (20261126130000)
- `public.system_settings` — PENDENTE — configuração global, decidir se é por tenant (20261123080000)
- `public.convites_usuario` — PENDENTE — convite de acesso ao tenant, sem `tenant_id` na tabela; isolar exige coluna + policy nova
- `public.feature_flags` — PENDENTE — flag global de plataforma, mesmo caso de system_settings

## ❌ Regressão: policy nova sem cláusula `TO` (vale para `anon`)

- `20261228090000_F268_historico_reposicao.sql`: 0 → 1
- `supabase/migrations/20261228090000_F268_historico_reposicao.sql:123` — policy `tenant_isolation`
