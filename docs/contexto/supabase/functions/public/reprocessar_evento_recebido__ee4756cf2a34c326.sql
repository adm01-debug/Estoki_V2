CREATE OR REPLACE FUNCTION public.reprocessar_evento_recebido(p_evento_id uuid)
 RETURNS boolean
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
BEGIN
  IF auth.uid() IS NOT NULL THEN
    RAISE EXCEPTION 'reprocessar_evento_recebido é só do service_role' USING ERRCODE = '42501';
  END IF;
  RETURN public.processar_evento_recebido(p_evento_id);
END
$function$
