CREATE OR REPLACE FUNCTION public.refresh_dashboard_materialized_views()
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE
  v_started_at timestamptz := clock_timestamp();
  v_durations  jsonb := '{}'::jsonb;
  v_t0         timestamptz;
BEGIN
  IF NOT public.has_role(auth.uid(), 'admin') THEN
    RAISE EXCEPTION 'Acesso restrito a administradores';
  END IF;

  v_t0 := clock_timestamp();
  REFRESH MATERIALIZED VIEW CONCURRENTLY public.mv_audit_daily;
  v_durations := v_durations || jsonb_build_object(
    'mv_audit_daily_ms',
    EXTRACT(EPOCH FROM (clock_timestamp() - v_t0)) * 1000
  );

  v_t0 := clock_timestamp();
  REFRESH MATERIALIZED VIEW CONCURRENTLY public.mv_alertas_severidade;
  v_durations := v_durations || jsonb_build_object(
    'mv_alertas_severidade_ms',
    EXTRACT(EPOCH FROM (clock_timestamp() - v_t0)) * 1000
  );

  v_t0 := clock_timestamp();
  REFRESH MATERIALIZED VIEW CONCURRENTLY public.mv_notificacoes_tipo;
  v_durations := v_durations || jsonb_build_object(
    'mv_notificacoes_tipo_ms',
    EXTRACT(EPOCH FROM (clock_timestamp() - v_t0)) * 1000
  );

  RETURN jsonb_build_object(
    'refreshed_at', v_started_at,
    'total_ms', EXTRACT(EPOCH FROM (clock_timestamp() - v_started_at)) * 1000,
    'per_view', v_durations
  );
END;
$function$
