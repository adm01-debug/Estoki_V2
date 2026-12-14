-- F466b: a auditoria de linha gravava em colunas que o historico de migrations
-- nunca criou. audit_log nasceu em 20251230000001_create_audit_log_table.sql
-- apenas com user_id, action, entity_type, entity_id, old_values, new_values,
-- metadata, ip_address, user_agent, created_at; o trigger
-- audit_sensitive_row_change (20260715174907) insere user_email, user_nome e
-- entity_label. Em producao (ookjbflsnoefnsixrspc) as tres colunas existem --
-- foram criadas por fora do versionamento --, mas o replay das migrations aborta
-- todo INSERT/UPDATE/DELETE em orders, ajustes_estoque, gamificacao_transacoes:
--
--   column "user_email" of relation "audit_log" does not exist
--
-- Ou seja, um ambiente restaurado a partir do repo fica com a trilha de
-- auditoria quebrada e derruba a escrita das tabelas auditadas.
--
-- As duas migrations seguintes falham no replay pelo mesmo motivo, e continuam
-- falhando: 20260619152035 (log_audit_event insere as mesmas colunas) e
-- 20260619152232 (policy de INSERT de audit_log referencia user_email e
-- user_nome). Esta migration tem versao posterior as duas, entao nao as
-- destrava -- corrigir aquelas exigiria versionar esta antes de 2026-06-19, e
-- um arquivo novo com versao no passado so entra na producao com
-- `supabase db push --include-all`. O que elas criam ja existe em producao com
-- outros nomes (view own/admin, insert so service_role, tenant), medido em
-- 2026-12-15; o replay dessas duas fica como divida antiga, fora deste escopo.
--
-- Esta migration alinha o schema do repo ao que o repositorio ja espera, de
-- forma idempotente, sem tocar em dado existente (nenhuma coluna e NOT NULL).
-- Em producao e no-op: as tres colunas ja existem lá (ver PR).
--
ALTER TABLE public.audit_log
  ADD COLUMN IF NOT EXISTS user_email text,
  ADD COLUMN IF NOT EXISTS user_nome text,
  ADD COLUMN IF NOT EXISTS entity_label text;

COMMENT ON COLUMN public.audit_log.user_email IS 'E-mail de quem executou a acao, copiado de profiles no momento do evento';
COMMENT ON COLUMN public.audit_log.user_nome IS 'Nome de quem executou a acao, copiado de profiles no momento do evento';
COMMENT ON COLUMN public.audit_log.entity_label IS 'Rotulo legivel do registro auditado (ex.: Pedido PED-123)';

DO $mig$
DECLARE
  faltam text;
BEGIN
  SELECT string_agg(c, ', ') INTO faltam
  FROM unnest(ARRAY['user_email', 'user_nome', 'entity_label']) AS c
  WHERE NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_schema = 'public' AND table_name = 'audit_log' AND column_name = c
  );

  IF faltam IS NOT NULL THEN
    RAISE EXCEPTION 'F466b: colunas ausentes em public.audit_log: %', faltam;
  END IF;

  RAISE NOTICE 'F466b: audit_log alinhado com audit_sensitive_row_change (user_email, user_nome, entity_label)';
END
$mig$;