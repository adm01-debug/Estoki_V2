CREATE OR REPLACE FUNCTION public.evento_inbox_ao_receber()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
BEGIN
  PERFORM public.processar_evento_recebido(NEW.evento_id);
  RETURN NULL;
END
$function$
