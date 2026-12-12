-- Etapa 079/080: `public.audit_log` nasceu em 20251230000001 com 11 colunas, mas tres consumidores
-- foram escritos contra o schema rico de `public.audit_logs` (20260512174934):
--
--   * public.log_audit_event() (20260513140135:48-70, redefinida em 20260619152035) insere
--     user_email, user_nome e entity_label -- chamada por src/services/auditService.ts:82;
--   * public.audit_sensitive_row_change() insere as mesmas colunas e roda nos triggers de
--     ajustes_estoque, orders e gamificacao_transacoes;
--   * src/pages/admin/AuditoriaCriticaPage.tsx:127 le entity_label e
--     src/services/auditService.ts:65 filtra por user_email.
--
-- Medido no replay: audit_log tem hoje
--   id,user_id,action,entity_type,entity_id,old_values,new_values,metadata,ip_address,user_agent,created_at,tenant_id
-- e `insert into public.ajustes_estoque` aborta com
--   ERROR: column "user_email" of relation "audit_log" does not exist
-- ou seja, o operador nao consegue pedir ajuste de estoque e a auditoria nunca grava.
-- O indice `idx_audit_log_user_email` de 20260522151811 tambem falha por falta da coluna.
--
-- Em producao as colunas ja existem (types.ts:797-814), entao tudo aqui e no-op la.
-- Aditivo: nenhuma coluna, policy, GRANT ou trigger existente e alterado.

alter table public.audit_log
  add column if not exists user_email text,
  add column if not exists user_nome text,
  add column if not exists entity_label text;

create index if not exists idx_audit_log_user_email on public.audit_log (user_email);
