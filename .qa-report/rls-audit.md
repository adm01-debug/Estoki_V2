# RLS Audit

<<<<<<< HEAD
- Tabelas ativas em `public`: **109**
- Sem RLS habilitado: **0**
- Sem policy: **0**
- Com RLS e sem isolamento por tenant: **0** (76 em `v_tabelas`, 43 exceções declaradas)
=======
- Tabelas ativas em `public`: **107**
- Sem RLS habilitado: **0**
- Sem policy: **0**
- Com RLS e sem isolamento por tenant: **0** (76 em `v_tabelas`, 41 exceções declaradas)
>>>>>>> 537b2dd14 (fix(rls): historico_reposicao entra no gate de isolamento (F268))
- Policies sem cláusula `TO`: **69** (baseline 69)
- Policies de escrita sem `WITH CHECK`: **17** (baseline 17)
- Funções `SECURITY DEFINER` sem `SET search_path`: **0** (baseline —)

## ⚠️ Dívida declarada: sem isolamento por tenant, não reprova

- `public.produtos_sync_estado` — PENDENTE — estado de sync do catálogo, 1 linha por integração (20261126130000)
- `public.system_settings` — PENDENTE — configuração global, decidir se é por tenant (20261123080000)
- `public.convites_usuario` — PENDENTE — convite de acesso ao tenant, sem `tenant_id` na tabela; isolar exige coluna + policy nova
- `public.feature_flags` — PENDENTE — flag global de plataforma, mesmo caso de system_settings

✅ Todas as tabelas públicas têm RLS habilitado e ao menos uma policy; sem regressão de `TO` nem de `WITH CHECK`.
