CREATE OR REPLACE FUNCTION public.get_dashboard_metrics(_dias integer DEFAULT 30)
 RETURNS jsonb
 LANGUAGE plpgsql
 STABLE SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE
  v_result jsonb;
BEGIN
  IF NOT public.has_role(auth.uid(), 'admin') THEN
    RAISE EXCEPTION 'Acesso restrito a administradores';
  END IF;

  SELECT jsonb_build_object(
    'audit',        COALESCE((SELECT jsonb_agg(row_to_json(a)) FROM (
                       SELECT * FROM public.mv_audit_daily
                       WHERE dia >= current_date - _dias
                       ORDER BY dia DESC LIMIT 500
                    ) a), '[]'::jsonb),
    'alertas',      COALESCE((SELECT jsonb_agg(row_to_json(b)) FROM (
                       SELECT * FROM public.mv_alertas_severidade
                       WHERE dia >= current_date - _dias
                       ORDER BY dia DESC LIMIT 500
                    ) b), '[]'::jsonb),
    'notificacoes', COALESCE((SELECT jsonb_agg(row_to_json(c)) FROM (
                       SELECT * FROM public.mv_notificacoes_tipo
                       WHERE dia >= current_date - _dias
                       ORDER BY dia DESC LIMIT 500
                    ) c), '[]'::jsonb),
    'generated_at', now()
  ) INTO v_result;

  RETURN v_result;
END;
$function$
