# RLS Audit

- Tabelas ativas em `public`: **99**
- Sem RLS habilitado: **0**
- Sem policy: **0**
- Com RLS e sem isolamento por tenant: **0** (76 em `v_tabelas`, 29 exceções declaradas)
- Policies sem cláusula `TO`: **150** (baseline 150)
- Policies de escrita sem `WITH CHECK`: **88** (baseline 88)

## ⚠️ Dívida declarada: sem isolamento por tenant, não reprova

- `public.audit_logs` — PENDENTE — tabela legada duplicada de audit_log (20240115000002); decidir se sai
- `public.products` — PENDENTE — isolamento está em PR aberta (#517), não na main
- `public.inventory_counts` — PENDENTE — isolamento está em PR aberta (#517), não na main
- `public.inventory_count_items` — PENDENTE — filha de inventory_counts (20240115000003), mesma PR
- `public.notifications` — PENDENTE — Fase 3 (20240115000001)
- `public.recebimentos` — PENDENTE — Fase 3 (20251220114459)
- `public.triagens` — PENDENTE — Fase 3 (20251220114813)
- `public.produtos_sync_estado` — PENDENTE — estado de sync do catálogo, 1 linha por integração (20261126130000)
- `public.system_settings` — PENDENTE — configuração global, decidir se é por tenant (20261123080000)

✅ Todas as tabelas públicas têm RLS habilitado e ao menos uma policy; sem regressão de `TO` nem de `WITH CHECK`.
