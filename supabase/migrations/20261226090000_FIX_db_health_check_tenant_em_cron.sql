-- db-health-check roda a cada hora pelo pg_cron. O job ja mandava o papel
-- (set_config('request.jwt.claims', '{"role":"service_role"}')), mas
-- check_db_alert_thresholds so lia esse setting para v_is_service e depois
-- chamava effective_tenant_id(), que depende de auth.uid()/tenant_members.
-- Fora de request autenticado as duas resolvem NULL e o INSERT em
-- alertas_historico (tenant_id NOT NULL) abortava o job inteiro:
-- 168 execucoes em 7 dias, todas com 23502 (CT-088).
--
-- Agora o papel de servico resolve o tenant padrao explicitamente. O
-- comportamento em request autenticado fica igual.
CREATE OR REPLACE FUNCTION public.check_db_alert_thresholds(
  p_wal_limit_mb integer DEFAULT 500,
  p_rollback_ratio numeric DEFAULT 0.05
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $function$
DECLARE
  v_is_service boolean := coalesce(
    (current_setting('request.jwt.claims', true)::jsonb ->> 'role') = 'service_role', false);
  v_wal_bytes bigint := 0;
  v_commit bigint;
  v_rollback bigint;
  v_deadlocks bigint;
  v_prev public.db_health_snapshots%ROWTYPE;
  v_d_commit bigint := 0;
  v_d_rollback bigint := 0;
  v_d_deadlocks bigint := 0;
  v_ratio numeric := 0;
  v_alerts jsonb := '[]'::jsonb;
BEGIN
  -- job do pg_cron nao tem auth.uid(): sem o papel de servico o tenant e o padrao
  v_tenant := public.effective_tenant_id();
  IF v_tenant IS NULL THEN
    v_tenant := public.default_tenant_id();
  END IF;
