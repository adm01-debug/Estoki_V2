CREATE OR REPLACE FUNCTION public.incrementar_metrica_dashboard(p_tipo text, p_valor integer DEFAULT 1)
 RETURNS void
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
BEGIN
    INSERT INTO public.metricas_dashboard (data, tipo, valor)
    VALUES (CURRENT_DATE, p_tipo, p_valor)
    ON CONFLICT (data, tipo)
    DO UPDATE SET valor = public.metricas_dashboard.valor + p_valor, updated_at = now();
END;
$function$
