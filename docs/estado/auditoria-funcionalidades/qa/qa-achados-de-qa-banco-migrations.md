# Achados de QA (docs/qa/03-ACHADOS.md) — Achados de QA — banco-migrations

[← índice](../README.md)

| Prontos/corrigidos | Parciais | Não feitos | Não verificáveis |
| ------------------ | -------- | ---------- | ---------------- |
| 0                  | 2        | 0          | 1                |

Defeitos de `docs/qa/03-ACHADOS.md` que **continuam** no HEAD (não implementado = defeito intacto; parcial = corrigido em parte).

### F037. F037 — Aplicar migrations pendentes derruba o controle de papel em produção

- **Fonte:** `docs/qa/03-ACHADOS.md:353` · **Hoje (37217c6):** **PARCIAL** · confiança media
- **O que falta:**
  - has_role(uuid, app_role) continua com EXECUTE revogado de authenticated em todas as migrations do repo; nenhuma migration posterior a 20260619201509 reconcede
  - Estado real em produção não verificado nesta tarefa (AGENTS.md proíbe acesso a produção) — divergência constatada é só entre arquivos de migration
- **Evidência no HEAD:**
  - supabase/migrations/20260619201509_d5557536-26d7-4286-828b-8e84c1ec773d.sql:1-9 — REVOKE de has_role, has_role_v2, get_user_role, get_current_user_permissions de authenticated/anon/PUBLIC continua intocado (arquivo é append-only, não foi editado)
  - supabase/migrations/20261129100000_SEC_revoke_anon_todas_funcoes.sql:49-61 — sweep por catálogo que GRANT EXECUTE ... TO authenticated para toda função não-trigger fora de uma allowlist fixa; has_role_v2 e get_current_user_permissions NÃO estão na allowlist ('has_role','is_tenant_admin',...) então são restauradas para authenticated por este sweep
  - supabase/migrations/20261129150000_SEC_anon_preserva_privilegio_authenticated.sql:56-67,84-98 — reafirma preservando o que 'authenticated' já tinha; has_role fica na allowlist e é excluído do sweep inteiramente ('citada em policies de RLS... deixar de propósito'), então seu REVOKE de 20260619201509 nunca é desfeito; get_user_role é revogado de novo explicitamente (linha 42-43), tratado como função

### F038. F038 — Três fontes de verdade sobre o schema, nenhuma igual à outra

- **Fonte:** `docs/qa/03-ACHADOS.md:363` · **Hoje (37217c6):** **NÃO VERIFICÁVEL estaticamente** · confiança baixa
- **O que falta:**
  - Sem leitura do schema real de produção não é possível confirmar se types.ts foi de fato regenerado a partir do banco atual ou só editado à mão; 8 tabelas ainda não aparecem nos tipos
- **Evidência no HEAD:**
  - src/integrations/supabase/types.ts — entity_versions e feature_flags agora existem como tabelas (não existiam no achado); integration_logs, reorder_suggestions, shipments, stock_alerts, suppliers (as 5 'só em produção') também aparecem agora nos tipos
  - Mesmo grep — audit_logs, import_logs, inventory_count_items, inventory_counts, notifications, recebimentos, stock_reservations, triagens continuam ausentes de types.ts (8 das 10 tabelas do achado original ainda divergem)
  - Verificação objeto-a-objeto contra produção (o método original, EXECUTADO via REST) não foi refeito nesta tarefa — proibido acessar banco de produção

### F161. F161 — 45 tabelas citadas no código não existem em produção

- **Fonte:** `docs/qa/03-ACHADOS.md:1638` · **Hoje (37217c6):** **PARCIAL** · confiança alta
- **O que falta:**
  - produtos_estoque, location_stock e lots continuam sem CREATE TABLE em supabase/migrations/
  - Mesmo com entity_versions e feature_flags já existindo, os casts 'as any' em useVersions.ts:23 e useEntityVersions.ts:45 não foram removidos
- **Evidência no HEAD:**
  - src/hooks/useVersions.ts:23 e src/hooks/useEntityVersions.ts:45 ainda fazem (supabase.from("entity_versions" as any) as any) — cast mantido mesmo após a tabela existir
  - supabase/migrations/20261127200000_WMS_entity_versions.sql:22 cria public.entity_versions (commit b907903, PR #330) — tabela agora existe, corrigindo esse caso específico
  - src/lib/featureFlags.ts:59 chama supabase.from("feature_flags") sem cast; supabase/migrations/20261130090000_FLAGS_feature_flags.sql:17 cria public.feature_flags (commit 82528aa, PR #350) — tabela agora existe
