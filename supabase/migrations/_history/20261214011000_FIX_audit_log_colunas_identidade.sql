-- F541b / etapa 080: `audit_log.user_email`, `audit_log.user_nome` e `audit_log.entity_label` existem em producao
-- (src/integrations/supabase/types.ts:797-814) mas nenhuma migration do repositorio cria
-- essas colunas. Prova do drift: replay limpo do repo produz
--   id,user_id,action,entity_type,entity_id,old_values,new_values,metadata,ip_address,user_agent,created_at,tenant_id
-- -- sem user_email nem user_nome -- enquanto 20260522151811 cria o indice
-- `idx_audit_log_user_email` sobre a coluna e 20261207120000 (F467b) faz o
-- log_audit_event gravar user_email/user_nome. Nos dois casos a migration/function
-- aborta em banco novo (42703), e o replay do repo so nao aponta isso porque cada
-- arquivo com defeito entra na lista de falhas conhecidas.
--
-- Em producao as colunas ja existem, entao ADD COLUMN IF NOT EXISTS e no-op. O efeito
-- e alinhar o repositorio com o banco real e desbloquear 20260522151811 no replay.

DO $mig$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_tables WHERE schemaname = 'public' AND tablename = 'audit_log') THEN
    RAISE NOTICE 'audit_log ausente, nada a fazer';
    RETURN;
  END IF;

  EXECUTE 'ALTER TABLE public.audit_log ADD COLUMN IF NOT EXISTS user_email text';
  EXECUTE 'ALTER TABLE public.audit_log ADD COLUMN IF NOT EXISTS user_nome text';
  EXECUTE 'ALTER TABLE public.audit_log ADD COLUMN IF NOT EXISTS entity_label text';
  RAISE NOTICE 'audit_log: user_email, user_nome e entity_label garantidos';
END
$mig$;